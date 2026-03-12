import uuid
from database import SessionLocal, engine
import models

# Ensure tables are created
models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Clear existing
db.query(models.PortfolioItem).delete()

mock_items = [
	models.PortfolioItem(id=str(uuid.uuid4()), ticker="AAPL", name="Apple Inc.", quantity=50, avg_price=150.0, target_price=200.0, category="Aggressive", market="US", dividend_yield=0.5),
	models.PortfolioItem(id=str(uuid.uuid4()), ticker="MSFT", name="Microsoft", quantity=30, avg_price=250.0, target_price=450.0, category="Stable", market="US", dividend_yield=0.8),
	models.PortfolioItem(id=str(uuid.uuid4()), ticker="O", name="Realty Income", quantity=100, avg_price=55.0, target_price=70.0, category="Stable", market="US", dividend_yield=5.5),
	models.PortfolioItem(id=str(uuid.uuid4()), ticker="005930.KS", name="Samsung", quantity=200, avg_price=70000.0, target_price=90000.0, category="Stable", market="KR", dividend_yield=2.0),
	models.PortfolioItem(id=str(uuid.uuid4()), ticker="KRW-BTC", name="Bitcoin", quantity=0.05, avg_price=80000000.0, target_price=150000000.0, category="Aggressive", market="ETC", dividend_yield=0.0),
]

for item in mock_items:
	db.add(item)

db.commit()
db.close()
print("Database seeded.")
