from sqlalchemy import Column, Integer, String, Float
from database import Base

class PortfolioItem(Base):
	__tablename__ = "portfolio"

	id = Column(String, primary_key=True, index=True)
	ticker = Column(String, index=True)
	name = Column(String)
	quantity = Column(Float, default=0.0)
	avg_price = Column(Float, default=0.0)
	target_price = Column(Float, default=0.0)
	category = Column(String) # 'Stable' or 'Aggressive'
	market = Column(String) # 'US', 'KR', 'ETC'
	dividend_yield = Column(Float, default=0.0)
