# Smart-Finance Dashboard

Asset management dashboard optimizing rebalancing, tax calculation, and tracking growth/dividends.

## Structure
- `backend/`: FastAPI application acting as a BFF (Backend For Frontend) for financial data and logic.
- `frontend/`: React + Vite application with Ant Design Pro.

## Setup

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
