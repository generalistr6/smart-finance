import yfinance as yf
import pyupbit
from cachetools import cached, TTLCache

# Cache up to 100 items for 60 seconds (reduces redundant API calls drastically)
cache = TTLCache(maxsize=100, ttl=60)

@cached(cache)
def get_us_stock_price(ticker: str) -> float:
	try:
		stock = yf.Ticker(ticker)
		current_price = stock.fast_info['lastPrice']
		return float(current_price)
	except Exception as e:
		print(f"Error fetching US stock {ticker}: {e}")
		return 0.0

@cached(cache)
def get_kr_stock_price(ticker: str) -> float:
	try:
		if not ticker.endswith(".KS") and not ticker.endswith(".KQ"):
			ticker_yf = f"{ticker}.KS"
		else:
			ticker_yf = ticker
		stock = yf.Ticker(ticker_yf)
		current_price = stock.fast_info['lastPrice']
		return float(current_price)
	except Exception as e:
		print(f"Error fetching KR stock {ticker}: {e}")
		return 0.0

@cached(cache)
def get_crypto_price(ticker: str) -> float:
	try:
		price = pyupbit.get_current_price(ticker)
		return float(price) if price else 0.0
	except Exception as e:
		print(f"Error fetching Crypto {ticker}: {e}")
		return 0.0

@cached(cache)
def get_usd_krw_rate() -> float:
	try:
		rate = yf.Ticker("USDKRW=X")
		return float(rate.fast_info['lastPrice'])
	except Exception as e:
		print(f"Error fetching FX rate: {e}")
		return 1300.0 # Fallback mock rate

@cached(cache)
def get_asset_metadata(ticker: str) -> dict:
	market = "US"
	if ticker.startswith("KRW-"):
		market = "ETC"
	elif ticker.endswith(".KS") or ticker.endswith(".KQ") or ticker.isdigit():
		if ticker.isdigit():
			ticker = f"{ticker}.KS"
		market = "KR"

	name = ticker
	yield_pct = 0.0

	try:
		if market == "ETC":
			name = ticker.replace("KRW-", "") + " (Crypto)"
		else:
			stock = yf.Ticker(ticker)
			info = stock.info
			# Fallbacks for name
			if 'shortName' in info and info['shortName']:
				name = info['shortName']
			elif 'longName' in info and info['longName']:
				name = info['longName']
			
			# Dividend Yield
			if 'dividendYield' in info and info['dividendYield'] is not None:
				yield_pct = float(info['dividendYield']) * 100
	except Exception as e:
		print(f"Error fetching metadata for {ticker}: {e}")

	return {
		"name": name,
		"market": market,
		"dividend_yield": yield_pct,
		"resolved_ticker": ticker
	}


