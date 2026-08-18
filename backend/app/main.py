from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api import auth, resources, food, lost_found, travel, admin, notifications, dashboard

app = FastAPI(
    title="CampusLoop API",
    description="AI-Powered Smart Campus Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(resources.router, prefix="/api/resources", tags=["Resource Sharing"])
app.include_router(food.router, prefix="/api/food", tags=["Food Rescue"])
app.include_router(lost_found.router, prefix="/api/lost-found", tags=["Lost & Found"])
app.include_router(travel.router, prefix="/api/travel", tags=["Smart Travel"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])


@app.get("/")
def root():
    return {"message": "CampusLoop API is running"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "CampusLoop API"}
