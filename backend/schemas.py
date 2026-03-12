from pydantic import BaseModel
from typing import Optional, List

class PortfolioItemBase(BaseModel):
	ticker: str
	name: Optional[str] = None
	quantity: float
	avg_price: float
	target_price: float
	category: str
	market: Optional[str] = None
	dividend_yield: Optional[float] = 0.0

class PortfolioItemCreate(PortfolioItemBase):
	id: str

class PortfolioItem(PortfolioItemBase):
	id: str

	class Config:
		from_attributes = True

class PortfolioItemWithPrice(PortfolioItem):
	current_price: float
	current_value: float # quantity * current_price
	profit_loss: float   # (current_price - avg_price) * quantity
	profit_loss_rate: float # (current_price / avg_price - 1) * 100

class PortfolioResponse(BaseModel):
	items: List[PortfolioItemWithPrice]
	fx_rate: float

