from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.database import Base
from app.models.user import User
from app.models.resource import Resource, ResourceRequest
from app.models.food import FoodPost, FoodReservation
from app.models.lost_found import LostFoundItem
from app.models.travel import TravelPost, TravelMatch
from app.models.notification import Notification, Rating
from app.utils.auth import get_password_hash
from datetime import datetime, timedelta, timezone
import random


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        existing_users = db.query(User).count()
        if existing_users > 0:
            print("Database already seeded!")
            return

        print("Seeding database...")
        now = datetime.now(timezone.utc)

        users = [
            User(
                email="admin@campus.edu",
                hashed_password=get_password_hash("admin123"),
                full_name="Admin User",
                role="admin",
                student_id="ADM001",
                department="Administration",
                is_verified=True,
                trust_score=100.0,
                total_ratings=0,
                rating_sum=0.0
            ),
            User(
                email="priya@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="Priya Sharma",
                role="student",
                student_id="STU001",
                department="Computer Science",
                year_of_study=3,
                phone="555-0101",
                is_verified=True,
                trust_score=85.0,
                total_ratings=12,
                rating_sum=100.0
            ),
            User(
                email="james@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="James O'Brien",
                role="student",
                student_id="STU002",
                department="Electrical Engineering",
                year_of_study=2,
                phone="555-0102",
                is_verified=True,
                trust_score=92.0,
                total_ratings=15,
                rating_sum=138.0
            ),
            User(
                email="prof.nguyen@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="Prof. Linh Nguyen",
                role="faculty",
                student_id="FAC001",
                department="Mechanical Engineering",
                phone="555-0103",
                is_verified=True,
                trust_score=95.0,
                total_ratings=20,
                rating_sum=190.0
            ),
            User(
                email="emma@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="Emma Rodriguez",
                role="organizer",
                student_id="ORG001",
                department="Student Affairs",
                phone="555-0104",
                is_verified=True,
                trust_score=88.0,
                total_ratings=18,
                rating_sum=158.0
            ),
            User(
                email="alex@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="Alex Nakamura",
                role="student",
                student_id="STU003",
                department="Business Administration",
                year_of_study=4,
                phone="555-0105",
                is_verified=True,
                trust_score=78.0,
                total_ratings=8,
                rating_sum=62.0
            ),
            User(
                email="lisa@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="Lisa Patel",
                role="student",
                student_id="STU004",
                department="Biology",
                year_of_study=1,
                phone="555-0106",
                is_verified=True,
                trust_score=82.0,
                total_ratings=10,
                rating_sum=82.0
            ),
            User(
                email="david@campus.edu",
                hashed_password=get_password_hash("password123"),
                full_name="David Kim",
                role="organizer",
                student_id="ORG002",
                department="Dining Services",
                phone="555-0107",
                is_verified=True,
                trust_score=90.0,
                total_ratings=22,
                rating_sum=198.0
            ),
        ]

        db.add_all(users)
        db.commit()

        resources = [
            Resource(
                title="Dell XPS 15 Laptop",
                description="High-performance laptop for coding and design work. Includes charger and carrying case.",
                category="electronics",
                owner_id=2,
                location="Turing Hall, Room 301",
                hourly_rate=5.0,
                deposit_amount=200.0,
                condition="excellent",
                is_available=True
            ),
            Resource(
                title="TI-84 Plus Calculator",
                description="Texas Instruments TI-84 Plus. Perfect for engineering courses.",
                category="electronics",
                owner_id=3,
                location="Newton Library, 2nd Floor",
                hourly_rate=2.0,
                deposit_amount=50.0,
                condition="good",
                is_available=True
            ),
            Resource(
                title="Intro to Algorithms (CLRS)",
                description="Introduction to Algorithms by CLRS. 3rd Edition. Light wear.",
                category="books",
                owner_id=6,
                location="Student Union, Info Desk",
                hourly_rate=1.0,
                deposit_amount=30.0,
                condition="good",
                is_available=True
            ),
            Resource(
                title="Epson Portable Projector",
                description="Portable projector for presentations. 3000 lumens. Includes HDMI cable.",
                category="equipment",
                owner_id=4,
                location="Faculty Office, Kepler Building",
                hourly_rate=10.0,
                deposit_amount=500.0,
                condition="excellent",
                is_available=True
            ),
            Resource(
                title="Trek Mountain Bike",
                description="Trek mountain bike. Good for getting around campus quickly.",
                category="transportation",
                owner_id=7,
                location="Bike Rack near Dorm B",
                hourly_rate=3.0,
                deposit_amount=100.0,
                condition="good",
                is_available=True
            ),
            Resource(
                title="Study Room - 4 Person",
                description="Private study room in the library. Seats 4 people. Whiteboard included.",
                category="spaces",
                owner_id=4,
                location="Newton Library, Room 205",
                hourly_rate=0.0,
                deposit_amount=10.0,
                condition="excellent",
                is_available=True
            ),
            Resource(
                title="Canon EOS DSLR Camera",
                description="DSLR camera with 18-55mm lens. Great for photography projects.",
                category="electronics",
                owner_id=6,
                location="Arts & Media Building",
                hourly_rate=8.0,
                deposit_amount=300.0,
                condition="excellent",
                is_available=True
            ),
            Resource(
                title="50ft Extension Cord",
                description="Heavy-duty extension cord. 12 gauge. Perfect for events.",
                category="equipment",
                owner_id=5,
                location="Student Org Office, Union B2",
                hourly_rate=1.0,
                deposit_amount=20.0,
                condition="good",
                is_available=True
            ),
        ]

        db.add_all(resources)
        db.commit()

        food_posts = [
            FoodPost(
                title="Catered Veggie Lasagna",
                description="Freshly prepared vegetarian lasagna from campus career fair. Still warm!",
                organizer_id=5,
                food_type="vegetarian",
                quantity=15,
                max_quantity=20,
                location="Student Union, Main Hall",
                latitude=40.7128,
                longitude=-74.0060,
                available_from=now,
                expires_at=now + timedelta(hours=4),
                is_available=True
            ),
            FoodPost(
                title="Leftover Pepperoni Pizza",
                description="5 large pepperoni pizzas from IEEE club meeting. Fresh!",
                organizer_id=8,
                food_type="non-vegetarian",
                quantity=12,
                max_quantity=15,
                location="Turing Hall, Cafeteria",
                latitude=40.7138,
                longitude=-74.0050,
                available_from=now,
                expires_at=now + timedelta(hours=3),
                is_available=True
            ),
            FoodPost(
                title="Organic Vegan Salads",
                description="Assorted vegan salads from wellness workshop. Organic ingredients.",
                organizer_id=5,
                food_type="vegan",
                quantity=8,
                max_quantity=10,
                location="Health Sciences Building, Lobby",
                latitude=40.7148,
                longitude=-74.0040,
                available_from=now + timedelta(minutes=30),
                expires_at=now + timedelta(hours=6),
                is_available=True
            ),
            FoodPost(
                title="Pastries & Muffins",
                description="Assorted pastries from faculty meeting. Croissants, muffins, and danishes.",
                organizer_id=8,
                food_type="bakery",
                quantity=20,
                max_quantity=25,
                location="Admin Building, Ground Floor",
                latitude=40.7118,
                longitude=-74.0070,
                available_from=now,
                expires_at=now + timedelta(hours=5),
                is_available=True
            ),
            FoodPost(
                title="Coffee & Tea Station",
                description="Freshly brewed coffee and assorted teas. Bring your own cup!",
                organizer_id=5,
                food_type="beverages",
                quantity=30,
                max_quantity=50,
                location="Newton Library, 1st Floor",
                latitude=40.7158,
                longitude=-74.0030,
                available_from=now,
                expires_at=now + timedelta(hours=8),
                is_available=True
            ),
        ]

        db.add_all(food_posts)
        db.commit()

        lost_found_items = [
            LostFoundItem(
                title="Black North Face Backpack",
                description="North Face backpack with laptop compartment. Contains notebooks and charger.",
                category="bags",
                status="lost",
                reporter_id=2,
                location="Newton Library, 3rd Floor",
                latitude=40.7158,
                longitude=-74.0030,
                reward_amount=25.0,
                is_resolved=False
            ),
            LostFoundItem(
                title="Blue Hydro Flask",
                description="Hydro Flask 32oz with stickers. Found near the gym.",
                category="personal",
                status="found",
                reporter_id=3,
                location="Campus Recreation Center",
                latitude=40.7168,
                longitude=-74.0020,
                is_resolved=False
            ),
            LostFoundItem(
                title="Black iPhone 13",
                description="Black iPhone 13 with clear case. Wallpaper is a sunset photo.",
                category="electronics",
                status="lost",
                reporter_id=7,
                location="Student Union, Food Court",
                latitude=40.7128,
                longitude=-74.0060,
                reward_amount=100.0,
                is_resolved=False
            ),
            LostFoundItem(
                title="Student ID Card",
                description="ID card found near the south parking lot. Name: Alex Nakamura.",
                category="documents",
                status="found",
                reporter_id=4,
                location="South Parking Lot",
                latitude=40.7108,
                longitude=-74.0080,
                is_resolved=False
            ),
            LostFoundItem(
                title="Red Compact Umbrella",
                description="Large red umbrella. Left in the umbrella stand at the main entrance.",
                category="personal",
                status="found",
                reporter_id=5,
                location="Kepler Building, Main Entrance",
                latitude=40.7138,
                longitude=-74.0050,
                is_resolved=False
            ),
            LostFoundItem(
                title="Wire-Frame Reading Glasses",
                description="Wire-frame reading glasses in a blue case. Left in the computer lab.",
                category="personal",
                status="lost",
                reporter_id=6,
                location="Turing Hall, Lab 102",
                latitude=40.7148,
                longitude=-74.0040,
                reward_amount=15.0,
                is_resolved=False
            ),
        ]

        db.add_all(lost_found_items)
        db.commit()

        travel_posts = [
            TravelPost(
                user_id=2,
                starting_point="Campus Main Gate",
                destination="Riverside Mall",
                start_latitude=40.7128,
                start_longitude=-74.0060,
                dest_latitude=40.7178,
                dest_longitude=-74.0010,
                departure_time=now + timedelta(hours=2),
                available_seats=3,
                vehicle_type="car",
                is_available=True,
                route_distance=3.5,
                route_duration=15.0
            ),
            TravelPost(
                user_id=3,
                starting_point="Turing Hall",
                destination="Airport Terminal",
                start_latitude=40.7138,
                start_longitude=-74.0050,
                dest_latitude=40.6895,
                dest_longitude=-74.0445,
                departure_time=now + timedelta(hours=5),
                available_seats=2,
                vehicle_type="car",
                is_available=True,
                route_distance=25.0,
                route_duration=45.0
            ),
            TravelPost(
                user_id=6,
                starting_point="Student Union",
                destination="Downtown Shopping District",
                start_latitude=40.7128,
                start_longitude=-74.0060,
                dest_latitude=40.7198,
                dest_longitude=-73.9990,
                departure_time=now + timedelta(hours=1),
                available_seats=4,
                vehicle_type="van",
                is_available=True,
                route_distance=4.2,
                route_duration=20.0
            ),
            TravelPost(
                user_id=7,
                starting_point="Newton Library",
                destination="Innovation Research Park",
                start_latitude=40.7158,
                start_longitude=-74.0030,
                dest_latitude=40.7208,
                dest_longitude=-74.0000,
                departure_time=now + timedelta(hours=3),
                available_seats=1,
                vehicle_type="bicycle",
                is_available=True,
                route_distance=2.8,
                route_duration=12.0
            ),
        ]

        db.add_all(travel_posts)
        db.commit()

        notifications = [
            Notification(
                user_id=2,
                title="Welcome to CampusLoop!",
                message="Your account has been verified. Start exploring the platform!",
                type="welcome",
                is_read=True
            ),
            Notification(
                user_id=3,
                title="New Food Available",
                message="Veggie lasagna is now available at the Student Union!",
                type="food_available",
                reference_id=1,
                reference_type="food",
                is_read=False
            ),
            Notification(
                user_id=5,
                title="Resource Request",
                message="Priya Sharma requested to borrow your Dell XPS 15 Laptop.",
                type="resource_request",
                reference_id=1,
                reference_type="resource",
                is_read=False
            ),
        ]

        db.add_all(notifications)
        db.commit()

        print("Database seeded successfully!")
        print(f"Created {len(users)} users")
        print(f"Created {len(resources)} resources")
        print(f"Created {len(food_posts)} food posts")
        print(f"Created {len(lost_found_items)} lost & found items")
        print(f"Created {len(travel_posts)} travel posts")
        print(f"Created {len(notifications)} notifications")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
