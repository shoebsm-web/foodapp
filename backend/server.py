from fastapi import FastAPI, APIRouter, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Constants for mock data
DFW_CITIES = ["Dallas", "Fort Worth", "Arlington", "Plano", "Irving", "Frisco", "McKinney", "Denton", "Garland", "Grand Prairie"]
AGE_GROUPS = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]
SERVICES = ["DoorDash", "Uber Eats"]

# Pydantic models
class UserRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_name: str
    age: int
    age_group: str
    city: str
    service: str
    monthly_spend: float
    total_orders: int
    signup_month: str
    created_at: str

class SummaryResponse(BaseModel):
    total_users: int
    doordash_users: int
    ubereats_users: int
    avg_monthly_spend: float
    total_monthly_revenue: float
    avg_orders_per_user: float

class AgeGroupData(BaseModel):
    age_group: str
    doordash_users: int
    ubereats_users: int
    doordash_avg_spend: float
    ubereats_avg_spend: float

class TrendData(BaseModel):
    month: str
    doordash_users: int
    ubereats_users: int
    doordash_spend: float
    ubereats_spend: float

class CityData(BaseModel):
    city: str
    doordash_users: int
    ubereats_users: int
    total_spend: float

class PaginatedUsers(BaseModel):
    users: List[dict]
    total: int
    page: int
    page_size: int
    total_pages: int


def generate_user_name():
    first_names = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth",
                   "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen",
                   "Carlos", "Maria", "Jose", "Ana", "Miguel", "Rosa", "Luis", "Elena", "Diego", "Sofia",
                   "Wei", "Li", "Aisha", "Mohammed", "Priya", "Raj", "Yuki", "Kenji", "Fatima", "Omar"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
                  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
                  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"]
    return f"{random.choice(first_names)} {random.choice(last_names)}"


def get_age_group(age):
    if age < 25:
        return "18-24"
    if age < 35:
        return "25-34"
    if age < 45:
        return "35-44"
    if age < 55:
        return "45-54"
    if age < 65:
        return "55-64"
    return "65+"


def generate_mock_users(count=500):
    users = []
    months = ["Sep 2025", "Oct 2025", "Nov 2025", "Dec 2025", "Jan 2026", "Feb 2026"]
    
    # Age distribution weights (more 25-44 users)
    age_weights = {
        (18, 24): 0.20,
        (25, 34): 0.30,
        (35, 44): 0.25,
        (45, 54): 0.13,
        (55, 64): 0.08,
        (65, 80): 0.04,
    }
    
    # City population weights
    city_weights = [0.25, 0.18, 0.10, 0.10, 0.08, 0.08, 0.06, 0.05, 0.05, 0.05]
    
    # Service split: roughly 55% DoorDash, 45% Uber Eats
    service_weights = [0.55, 0.45]
    
    for _ in range(count):
        age_range = random.choices(list(age_weights.keys()), weights=list(age_weights.values()))[0]
        age = random.randint(age_range[0], age_range[1])
        city = random.choices(DFW_CITIES, weights=city_weights)[0]
        service = random.choices(SERVICES, weights=service_weights)[0]
        
        # Spending varies by age group
        base_spend = {
            "18-24": (30, 120),
            "25-34": (50, 200),
            "35-44": (60, 250),
            "45-54": (40, 180),
            "55-64": (30, 150),
            "65+": (20, 100),
        }
        ag = get_age_group(age)
        spend_range = base_spend[ag]
        monthly_spend = round(random.uniform(spend_range[0], spend_range[1]), 2)
        total_orders = max(1, int(monthly_spend / random.uniform(12, 30)))
        signup_month = random.choice(months)
        
        user = {
            "id": str(uuid.uuid4()),
            "user_name": generate_user_name(),
            "age": age,
            "age_group": ag,
            "city": city,
            "service": service,
            "monthly_spend": monthly_spend,
            "total_orders": total_orders,
            "signup_month": signup_month,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        users.append(user)
    return users


@api_router.get("/")
async def root():
    return {"message": "DFW Food Delivery Analytics API"}


@api_router.post("/seed")
async def seed_data():
    existing = await db.users.count_documents({})
    if existing > 0:
        return {"message": f"Database already has {existing} records. Skipping seed.", "count": existing}
    
    users = generate_mock_users(500)
    await db.users.insert_many(users)
    return {"message": f"Seeded {len(users)} user records", "count": len(users)}


@api_router.get("/analytics/summary", response_model=SummaryResponse)
async def get_summary():
    total = await db.users.count_documents({})
    doordash = await db.users.count_documents({"service": "DoorDash"})
    ubereats = await db.users.count_documents({"service": "Uber Eats"})
    
    pipeline = [{"$group": {"_id": None, "avg_spend": {"$avg": "$monthly_spend"}, "total_spend": {"$sum": "$monthly_spend"}, "avg_orders": {"$avg": "$total_orders"}}}]
    result = await db.users.aggregate(pipeline).to_list(1)
    
    stats = result[0] if result else {"avg_spend": 0, "total_spend": 0, "avg_orders": 0}
    
    return SummaryResponse(
        total_users=total,
        doordash_users=doordash,
        ubereats_users=ubereats,
        avg_monthly_spend=round(stats["avg_spend"], 2),
        total_monthly_revenue=round(stats["total_spend"], 2),
        avg_orders_per_user=round(stats["avg_orders"], 1)
    )


@api_router.get("/analytics/age-groups", response_model=List[AgeGroupData])
async def get_age_group_stats():
    pipeline = [
        {"$group": {
            "_id": {"age_group": "$age_group", "service": "$service"},
            "count": {"$sum": 1},
            "avg_spend": {"$avg": "$monthly_spend"}
        }}
    ]
    results = await db.users.aggregate(pipeline).to_list(100)
    
    age_data = {}
    for ag in AGE_GROUPS:
        age_data[ag] = {"age_group": ag, "doordash_users": 0, "ubereats_users": 0, "doordash_avg_spend": 0, "ubereats_avg_spend": 0}
    
    for r in results:
        ag = r["_id"]["age_group"]
        service = r["_id"]["service"]
        if ag in age_data:
            if service == "DoorDash":
                age_data[ag]["doordash_users"] = r["count"]
                age_data[ag]["doordash_avg_spend"] = round(r["avg_spend"], 2)
            else:
                age_data[ag]["ubereats_users"] = r["count"]
                age_data[ag]["ubereats_avg_spend"] = round(r["avg_spend"], 2)
    
    return [AgeGroupData(**v) for v in age_data.values()]


@api_router.get("/analytics/trends", response_model=List[TrendData])
async def get_trends():
    months = ["Sep 2025", "Oct 2025", "Nov 2025", "Dec 2025", "Jan 2026", "Feb 2026"]
    
    pipeline = [
        {"$group": {
            "_id": {"month": "$signup_month", "service": "$service"},
            "count": {"$sum": 1},
            "total_spend": {"$sum": "$monthly_spend"}
        }}
    ]
    results = await db.users.aggregate(pipeline).to_list(100)
    
    trend_data = {}
    for m in months:
        trend_data[m] = {"month": m, "doordash_users": 0, "ubereats_users": 0, "doordash_spend": 0, "ubereats_spend": 0}
    
    for r in results:
        m = r["_id"]["month"]
        service = r["_id"]["service"]
        if m in trend_data:
            if service == "DoorDash":
                trend_data[m]["doordash_users"] = r["count"]
                trend_data[m]["doordash_spend"] = round(r["total_spend"], 2)
            else:
                trend_data[m]["ubereats_users"] = r["count"]
                trend_data[m]["ubereats_spend"] = round(r["total_spend"], 2)
    
    return [TrendData(**trend_data[m]) for m in months]


@api_router.get("/analytics/cities", response_model=List[CityData])
async def get_city_stats():
    pipeline = [
        {"$group": {
            "_id": {"city": "$city", "service": "$service"},
            "count": {"$sum": 1},
            "total_spend": {"$sum": "$monthly_spend"}
        }}
    ]
    results = await db.users.aggregate(pipeline).to_list(100)
    
    city_data = {}
    for city in DFW_CITIES:
        city_data[city] = {"city": city, "doordash_users": 0, "ubereats_users": 0, "total_spend": 0}
    
    for r in results:
        city = r["_id"]["city"]
        service = r["_id"]["service"]
        if city in city_data:
            if service == "DoorDash":
                city_data[city]["doordash_users"] = r["count"]
            else:
                city_data[city]["ubereats_users"] = r["count"]
            city_data[city]["total_spend"] = round(city_data[city]["total_spend"] + r["total_spend"], 2)
    
    sorted_cities = sorted(city_data.values(), key=lambda x: x["doordash_users"] + x["ubereats_users"], reverse=True)
    return [CityData(**c) for c in sorted_cities]


@api_router.get("/users", response_model=PaginatedUsers)
async def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    service: Optional[str] = None,
    age_group: Optional[str] = None,
    city: Optional[str] = None,
    sort_by: Optional[str] = "monthly_spend",
    sort_order: Optional[str] = "desc"
):
    query = {}
    if service:
        query["service"] = service
    if age_group:
        query["age_group"] = age_group
    if city:
        query["city"] = city
    
    total = await db.users.count_documents(query)
    sort_dir = -1 if sort_order == "desc" else 1
    
    users = await db.users.find(query, {"_id": 0}).sort(sort_by, sort_dir).skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    
    total_pages = max(1, (total + page_size - 1) // page_size)
    
    return PaginatedUsers(
        users=users,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
