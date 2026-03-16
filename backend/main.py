import math
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import uuid

import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart-Finance API", version="0.1.0")

# helper to ensure JSON compatibility
def sanitize_float(value):
	if value is None or not math.isfinite(value):
		return 0.0
	return float(value)

# Configure CORS
app.add_middleware(
	CORSMiddleware,
	allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

@app.get("/")
def read_root():
	return {"message": "Welcome to Smart-Finance API"}

@app.get("/api/health")
def health_check():
	return {"status": "ok"}

import api_services

@app.get("/api/portfolio", response_model=schemas.PortfolioResponse)
def get_portfolio(db: Session = Depends(get_db)):
	items = db.query(models.PortfolioItem).all()
	
	# Group tickers for batch fetching
	ticker_market_pairs = [(item.ticker, item.market) for item in items]
	current_prices = api_services.get_batch_prices(ticker_market_pairs)
	fx_rate = api_services.get_usd_krw_rate()
	
	result_items = []
	for item in items:
		current_price = current_prices.get(item.ticker, 0.0)

		# If price couldn't be fetched, fallback to avg_price
		if current_price == 0.0:
			current_price = item.avg_price

		# Calculations
		current_value = item.quantity * current_price
		profit_loss = (current_price - item.avg_price) * item.quantity if item.avg_price > 0 else 0
		profit_loss_rate = ((current_price / item.avg_price) - 1) * 100 if item.avg_price > 0 else 0

		item_dict = {column.name: getattr(item, column.name) for column in item.__table__.columns}
		item_dict['current_price'] = sanitize_float(current_price)
		item_dict['current_value'] = sanitize_float(current_value)
		item_dict['profit_loss'] = sanitize_float(profit_loss)
		item_dict['profit_loss_rate'] = sanitize_float(profit_loss_rate)
		result_items.append(schemas.PortfolioItemWithPrice(**item_dict))
	
	return {
		"items": result_items,
		"fx_rate": fx_rate
	}

@app.post("/api/portfolio", response_model=schemas.PortfolioItem)
def create_portfolio_item(item: schemas.PortfolioItemCreate, db: Session = Depends(get_db)):
	item_dump = item.model_dump()
	ticker_input = item_dump['ticker'].upper()

	# Check for duplicates before creating
	existing_item = db.query(models.PortfolioItem).filter(models.PortfolioItem.ticker == ticker_input).first()
	if existing_item:
		raise HTTPException(status_code=400, detail="Ticker already exists in your portfolio")

	# Use yfinance/pyupbit logic to guess Name/Market/Yield
	metadata = api_services.get_asset_metadata(ticker_input)

	item_dump['ticker'] = metadata['resolved_ticker']
	if not item_dump.get('name'):
		item_dump['name'] = metadata['name']
	if not item_dump.get('market'):
		item_dump['market'] = metadata['market']
	if item_dump.get('dividend_yield') is None or item_dump.get('dividend_yield') == 0.0:
		item_dump['dividend_yield'] = metadata['dividend_yield']

	db_item = models.PortfolioItem(**item_dump)
	db.add(db_item)
	db.commit()
	db.refresh(db_item)
	return db_item

@app.get("/api/search-ticker")
def search_ticker(query: str):
	if not query or len(query) < 2:
		return []

	# Use yfinance for US/KR search proxy
	try:
		# yfinance doesn't have a perfect search API exposed cleanly, but we can do a basic lookup 
		# or just return a structured response for the frontend to use.
		# A better approach for real search is to use the Yahoo Finance search API directly via requests.
		import requests
		url = f"https://query2.finance.yahoo.com/v1/finance/search?q={query}&quotesCount=5&newsCount=0"
		headers = {'User-Agent': 'Mozilla/5.0'}
		resp = requests.get(url, headers=headers)
		if resp.status_code == 200:
			data = resp.json()
			quotes = data.get('quotes', [])
			results = []
			for q in quotes:
				# Filter out irrelevant types if needed
				if q.get('quoteType') in ['EQUITY', 'ETF', 'MUTUALFUND', 'CRYPTOCURRENCY']:
					results.append({
						"symbol": q.get('symbol'),
						"shortname": q.get('shortname', q.get('longname', 'Unknown')),
						"exchDisp": q.get('exchDisp', '')
					})
			return results
	except Exception as e:
		print(f"Search error: {e}")
	
	# Fallback or Upbit search proxy could be added here
	return []

@app.put("/api/portfolio/{item_id}", response_model=schemas.PortfolioItem)
def update_portfolio_item(item_id: str, item: schemas.PortfolioItemCreate, db: Session = Depends(get_db)):
	db_item = db.query(models.PortfolioItem).filter(models.PortfolioItem.id == item_id).first()
	if not db_item:
		raise HTTPException(status_code=404, detail="Item not found")

	item_dump = item.model_dump()
	# Optional: Re-fetch metadata if ticker changed significantly, or just trust the frontend form
	# For simplicity, we just update all fields from the form.
	for key, value in item_dump.items():
		setattr(db_item, key, value)
		
	db.commit()
	db.refresh(db_item)
	return db_item

@app.delete("/api/portfolio/{item_id}")
def delete_portfolio_item(item_id: str, db: Session = Depends(get_db)):
	db_item = db.query(models.PortfolioItem).filter(models.PortfolioItem.id == item_id).first()
	if not db_item:
		raise HTTPException(status_code=404, detail="Item not found")
	db.delete(db_item)
	db.commit()
	return {"ok": True}

@app.get("/api/tax-simulation")
def get_tax_simulation(db: Session = Depends(get_db)):
	items = db.query(models.PortfolioItem).filter(models.PortfolioItem.market == 'US').all()
	total_profit = 0.0
	details = []
	fx_rate = api_services.get_usd_krw_rate()
	
	# Batch fetch US prices
	ticker_market_pairs = [(item.ticker, 'US') for item in items]
	current_prices = api_services.get_batch_prices(ticker_market_pairs)

	for item in items:
		current_price = current_prices.get(item.ticker, 0.0)
		is_us = item.market == 'US'
		market_fx = fx_rate if is_us else 1.0
		
		# Current value in KRW for table and calculations
		current_value_krw = current_price * item.quantity * market_fx
		
		# profit_usd is price difference in USD for US stocks, or price difference in KRW/FX for KR stocks
		profit_diff_market = (current_price - item.avg_price) * item.quantity
		profit_usd = profit_diff_market if is_us else (profit_diff_market / fx_rate)
		profit_krw = profit_diff_market * fx_rate if is_us else profit_diff_market
		
		cost_basis_krw = item.avg_price * item.quantity * market_fx
		profit_rate = (profit_krw / cost_basis_krw * 100) if cost_basis_krw > 0 else 0
		
		# Only US stocks affect capital gains tax (22% rate usually applies to global profit for US residents/investors, 
		# but the user context is "US Stock Profit Details")
		if is_us:
			total_profit += profit_krw
		
		details.append({
			"ticker": item.ticker,
			"name": item.name,
			"profit_krw": sanitize_float(profit_krw),
			"profit_usd": sanitize_float(profit_usd),
			"current_value_krw": sanitize_float(current_value_krw),
			"profit_rate": sanitize_float(profit_rate)
		})
	
	deduction = 2500000 # 2.5 million KRW deduction
	taxable_profit = max(0, total_profit - deduction)
	estimated_tax = taxable_profit * 0.22 # 22% tax rate
	
	return {
		"total_profit_krw": sanitize_float(total_profit),
		"deduction": deduction,
		"taxable_profit_krw": sanitize_float(taxable_profit),
		"estimated_tax_krw": sanitize_float(estimated_tax),
		"fx_rate": sanitize_float(fx_rate),
		"details": details
	}

@app.get("/api/rebalancing")
def get_rebalancing_data(db: Session = Depends(get_db)):
	items = db.query(models.PortfolioItem).all()
	stable_value = 0.0
	aggressive_value = 0.0
	
	fx_rate = api_services.get_usd_krw_rate()
	
	# Batch fetch all prices
	ticker_market_pairs = [(item.ticker, item.market) for item in items]
	current_prices = api_services.get_batch_prices(ticker_market_pairs)

	for item in items:
		current_price = current_prices.get(item.ticker, 0.0)
		if item.market == 'US':
			value_krw = current_price * item.quantity * fx_rate
		else:
			value_krw = current_price * item.quantity
		
		# Ensure category matching is robust (case-insensitive or exact match per model)
		category_lower = (item.category or "").lower()
		if category_lower == 'stable':
			stable_value += value_krw
		else:
			aggressive_value += value_krw
			
	total = stable_value + aggressive_value
	return {
		"total_value_krw": sanitize_float(total),
		"stable_value": sanitize_float(stable_value),
		"aggressive_value": sanitize_float(aggressive_value),
		"stable_ratio": sanitize_float(stable_value / total * 100) if total > 0 else 0,
		"aggressive_ratio": sanitize_float(aggressive_value / total * 100) if total > 0 else 0,
		"fx_rate": sanitize_float(fx_rate)
	}

