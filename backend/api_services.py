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
				yield_pct = float(info['dividendYield'])
	except Exception as e:
		print(f"Error fetching metadata for {ticker}: {e}")

	return {
		"name": name,
		"market": market,
		"dividend_yield": yield_pct,
		"resolved_ticker": ticker
	}

def get_batch_prices(ticker_market_pairs: list) -> dict:
	"""
	ticker_market_pairs: List of tuples (ticker, market)
	Returns dict {ticker: price}
	"""
	results = {}
	yf_tickers = []
	crypto_tickers = []

	for ticker, market in ticker_market_pairs:
		if market == 'US':
			yf_tickers.append(ticker)
		elif market == 'KR':
			if not ticker.endswith(".KS") and not ticker.endswith(".KQ"):
				yf_tickers.append(f"{ticker}.KS")
			else:
				yf_tickers.append(ticker)
		elif market == 'ETC' or market == 'CRYPTO':
			crypto_tickers.append(ticker)
		else:
			results[ticker] = 0.0

	# Fetch YFinance prices in batch
	if yf_tickers:
		try:
			# Get a slightly wider period to ensure we have at least one data point
			data = yf.download(yf_tickers, period="5d", interval="1d", progress=False)
			if not data.empty:
				# If only one ticker, yf.download structure is different
				if len(yf_tickers) == 1:
					try:
						price = data['Close'].iloc[-1]
						results[yf_tickers[0]] = float(price)
					except Exception as inner_e:
						print(f"Single YF price error for {yf_tickers[0]}: {inner_e}")
						results[yf_tickers[0]] = 0.0
				else:
					for ticker in yf_tickers:
						try:
							# Case-insensitive column and multi-index handling
							col_data = data['Close'][ticker] if ticker in data['Close'].columns else data['Close']
							price = col_data.iloc[-1]
							results[ticker] = float(price)
						except Exception as inner_e:
							print(f"Batch YF price error for {ticker}: {inner_e}")
							results[ticker] = 0.0
			else:
				print(f"YF Download returned empty data for: {yf_tickers}")
		except Exception as e:
			print(f"Batch YF error: {e}")

	# Fetch Crypto prices in batch
	if crypto_tickers:
		try:
			prices = pyupbit.get_current_price(crypto_tickers)
			if isinstance(prices, dict):
				for ticker, price in prices.items():
					results[ticker] = float(price)
			elif len(crypto_tickers) == 1:
				results[crypto_tickers[0]] = float(prices)
		except Exception as e:
			print(f"Batch Crypto error: {e}")

	# Ensure all original tickers have a result (mapping back correctly for KR tickers with .KS suffix)
	final_results = {}
	for ticker, market in ticker_market_pairs:
		lookup_key = ticker
		if market == 'KR' and not ticker.endswith(".KS") and not ticker.endswith(".KQ"):
			lookup_key = f"{ticker}.KS"
		
		final_results[ticker] = results.get(lookup_key, 0.0)

	return final_results


