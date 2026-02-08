"""
Navisense AI - API Routes
All endpoints for route optimization, traffic prediction, weather, rider fatigue, analytics
"""

import random
import math
import time
import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter

api_router = APIRouter()

# ─── In-memory notification store ───
notifications_store = []

CUSTOMER_NAMES = [
    "Aditya Sharma", "Meera Patel", "Rohan Iyer", "Kavya Nair", "Suresh Kumar",
    "Divya Reddy", "Aryan Gupta", "Lakshmi Menon", "Nikhil Joshi", "Pooja Rao"
]


# ─── Simulated city locations (Bangalore, India) ───
LOCATIONS = [
    {"id": "depot", "name": "Central Warehouse", "lat": 12.9716, "lng": 77.5946},
    {"id": "d1", "name": "Koramangala Drop", "lat": 12.9352, "lng": 77.6245},
    {"id": "d2", "name": "Indiranagar Drop", "lat": 12.9784, "lng": 77.6408},
    {"id": "d3", "name": "Whitefield Drop", "lat": 12.9698, "lng": 77.7500},
    {"id": "d4", "name": "Jayanagar Drop", "lat": 12.9299, "lng": 77.5838},
    {"id": "d5", "name": "MG Road Drop", "lat": 12.9756, "lng": 77.6068},
    {"id": "d6", "name": "HSR Layout Drop", "lat": 12.9116, "lng": 77.6389},
    {"id": "d7", "name": "Electronic City Drop", "lat": 12.8399, "lng": 77.6770},
    {"id": "d8", "name": "Marathahalli Drop", "lat": 12.9591, "lng": 77.6974},
    {"id": "d9", "name": "BTM Layout Drop", "lat": 12.9166, "lng": 77.6101},
    {"id": "d10", "name": "Banashankari Drop", "lat": 12.9255, "lng": 77.5468},
]


def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
    return R * 2 * math.asin(math.sqrt(a))


# ─── Dashboard Stats ───
@api_router.get("/dashboard/stats")
def get_dashboard_stats():
    return {
        "activeDeliveries": random.randint(42, 78),
        "completedToday": random.randint(180, 320),
        "avgDeliveryTime": round(random.uniform(22, 38), 1),
        "onTimeRate": round(random.uniform(91, 98.5), 1),
        "fuelSaved": round(random.uniform(12, 25), 1),
        "co2Reduced": round(random.uniform(8, 18), 1),
        "activeRiders": random.randint(25, 55),
        "riderHealthScore": round(random.uniform(78, 95), 1),
        "totalDistance": round(random.uniform(450, 890), 1),
        "costSavings": round(random.uniform(15, 30), 1),
    }


# ─── Live Riders Feed ───
@api_router.get("/riders")
def get_riders():
    names = ["Arjun K", "Priya S", "Rahul M", "Sneha D", "Vikram P", "Ananya R", "Karthik B", "Deepa N"]
    statuses = ["delivering", "delivering", "delivering", "returning", "idle", "delivering"]
    riders = []
    for i, name in enumerate(names):
        loc = random.choice(LOCATIONS[1:])
        riders.append({
            "id": f"rider_{i+1}",
            "name": name,
            "status": random.choice(statuses),
            "lat": loc["lat"] + random.uniform(-0.005, 0.005),
            "lng": loc["lng"] + random.uniform(-0.005, 0.005),
            "currentDelivery": f"ORD-{random.randint(1000,9999)}",
            "fatigueLevel": round(random.uniform(15, 85), 1),
            "deliveriesCompleted": random.randint(5, 25),
            "rating": round(random.uniform(4.2, 5.0), 1),
            "speed": round(random.uniform(15, 45), 1),
        })
    return {"riders": riders}


# ─── Traffic Prediction (Simulated LSTM output) ───
@api_router.get("/traffic/predict")
def predict_traffic():
    hours = []
    base = 30
    for h in range(24):
        if 7 <= h <= 10:
            congestion = base + random.uniform(35, 55)
        elif 16 <= h <= 20:
            congestion = base + random.uniform(40, 60)
        elif 11 <= h <= 15:
            congestion = base + random.uniform(10, 25)
        else:
            congestion = base + random.uniform(-10, 10)
        hours.append({
            "hour": h,
            "label": f"{h:02d}:00",
            "congestionIndex": round(min(congestion, 95), 1),
            "predictedSpeed": round(max(10, 50 - congestion * 0.4 + random.uniform(-3, 3)), 1),
            "confidence": round(random.uniform(82, 97), 1),
        })
    return {
        "predictions": hours,
        "modelAccuracy": round(random.uniform(89, 95), 1),
        "lastUpdated": datetime.now().isoformat(),
    }


# ─── Weather Risk Analysis ───
@api_router.get("/weather/risk")
def get_weather_risk():
    conditions = ["Clear", "Partly Cloudy", "Overcast", "Light Rain", "Heavy Rain", "Thunderstorm"]
    weights = [30, 25, 20, 15, 7, 3]
    condition = random.choices(conditions, weights=weights)[0]
    risk_map = {"Clear": 5, "Partly Cloudy": 12, "Overcast": 20, "Light Rain": 45, "Heavy Rain": 75, "Thunderstorm": 92}
    return {
        "current": {
            "condition": condition,
            "temperature": round(random.uniform(22, 36), 1),
            "humidity": random.randint(40, 90),
            "windSpeed": round(random.uniform(5, 30), 1),
            "visibility": round(random.uniform(2, 10), 1),
            "riskScore": risk_map[condition] + random.randint(-3, 3),
        },
        "forecast": [
            {
                "time": (datetime.now() + timedelta(hours=i)).strftime("%H:%M"),
                "condition": random.choice(conditions[:4]),
                "riskScore": random.randint(5, 60),
                "temperature": round(random.uniform(22, 36), 1),
            }
            for i in range(1, 7)
        ],
        "alerts": [
            {"type": "warning", "message": "Heavy rain expected in South Bangalore after 4 PM", "severity": "medium"},
        ] if random.random() > 0.5 else [],
    }


# ─── Route Optimization (A* / Dijkstra simulation) ───
@api_router.post("/routes/optimize")
def optimize_route(payload: dict = None):
    num_stops = random.randint(4, 8)
    stops = random.sample(LOCATIONS[1:], min(num_stops, len(LOCATIONS) - 1))
    depot = LOCATIONS[0]

    # Simulate optimized vs original
    original_distance = 0
    prev = depot
    original_order = list(stops)
    for s in original_order:
        original_distance += haversine(prev["lat"], prev["lng"], s["lat"], s["lng"])
        prev = s
    original_distance += haversine(prev["lat"], prev["lng"], depot["lat"], depot["lng"])

    # "Optimized" - nearest neighbor heuristic
    optimized_order = []
    remaining = list(stops)
    current = depot
    optimized_distance = 0
    while remaining:
        nearest = min(remaining, key=lambda s: haversine(current["lat"], current["lng"], s["lat"], s["lng"]))
        optimized_distance += haversine(current["lat"], current["lng"], nearest["lat"], nearest["lng"])
        optimized_order.append(nearest)
        remaining.remove(nearest)
        current = nearest
    optimized_distance += haversine(current["lat"], current["lng"], depot["lat"], depot["lng"])

    savings = ((original_distance - optimized_distance) / original_distance) * 100

    # Build route waypoints
    waypoints = [{"lat": depot["lat"], "lng": depot["lng"], "name": depot["name"], "type": "depot"}]
    for i, s in enumerate(optimized_order):
        waypoints.append({
            "lat": s["lat"], "lng": s["lng"], "name": s["name"], "type": "delivery",
            "eta": f"{random.randint(8, 25)} min",
            "priority": random.choice(["high", "medium", "low"]),
            "package": f"PKG-{random.randint(1000,9999)}",
        })
    waypoints.append({"lat": depot["lat"], "lng": depot["lng"], "name": "Return to Depot", "type": "return"})

    return {
        "optimizedRoute": waypoints,
        "metrics": {
            "originalDistance": round(original_distance, 2),
            "optimizedDistance": round(optimized_distance, 2),
            "distanceSaved": round(original_distance - optimized_distance, 2),
            "savingsPercent": round(max(savings, 5), 1),
            "estimatedTime": f"{random.randint(45, 120)} min",
            "fuelSaved": f"{round(random.uniform(0.5, 3.0), 1)} L",
            "co2Reduced": f"{round(random.uniform(1.2, 7.5), 1)} kg",
        },
        "algorithm": random.choice(["A* + RL", "Dijkstra + LSTM", "Graph Neural + RL"]),
        "reoptimizations": random.randint(0, 5),
    }


# ─── Rider Fatigue Monitor ───
@api_router.get("/riders/fatigue")
def get_fatigue_data():
    riders = ["Arjun K", "Priya S", "Rahul M", "Sneha D", "Vikram P", "Ananya R", "Karthik B", "Deepa N"]
    data = []
    for name in riders:
        hours_active = round(random.uniform(1, 8), 1)
        fatigue = min(95, hours_active * 10 + random.uniform(-5, 15))
        data.append({
            "name": name,
            "hoursActive": hours_active,
            "fatigueScore": round(fatigue, 1),
            "heartRate": random.randint(65, 110),
            "deliveriesDone": random.randint(3, 20),
            "breaksTaken": random.randint(0, 3),
            "recommendation": "Take a break" if fatigue > 70 else "Good to continue",
            "status": "warning" if fatigue > 70 else ("caution" if fatigue > 50 else "good"),
        })
    return {
        "riders": sorted(data, key=lambda x: -x["fatigueScore"]),
        "averageFatigue": round(sum(d["fatigueScore"] for d in data) / len(data), 1),
        "ridersNeedingBreak": sum(1 for d in data if d["fatigueScore"] > 70),
    }


# ─── Carbon & Sustainability Metrics ───
@api_router.get("/carbon/metrics")
def get_carbon_metrics():
    days = []
    for i in range(30):
        date = (datetime.now() - timedelta(days=29-i)).strftime("%b %d")
        days.append({
            "date": date,
            "emissions": round(random.uniform(40, 80), 1),
            "saved": round(random.uniform(8, 25), 1),
            "deliveries": random.randint(150, 350),
        })
    return {
        "daily": days,
        "totals": {
            "totalEmissions": round(sum(d["emissions"] for d in days), 1),
            "totalSaved": round(sum(d["saved"] for d in days), 1),
            "avgPerDelivery": round(random.uniform(0.15, 0.35), 2),
            "treesEquivalent": random.randint(12, 45),
        },
    }


# ─── Analytics Overview ───
@api_router.get("/analytics/overview")
def get_analytics():
    return {
        "deliveryPerformance": {
            "labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            "onTime": [random.randint(85, 98) for _ in range(7)],
            "delayed": [random.randint(2, 15) for _ in range(7)],
            "total": [random.randint(200, 400) for _ in range(7)],
        },
        "routeEfficiency": {
            "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
            "beforeAI": [round(random.uniform(60, 75), 1) for _ in range(4)],
            "afterAI": [round(random.uniform(85, 97), 1) for _ in range(4)],
        },
        "costAnalysis": {
            "fuelCostReduction": round(random.uniform(18, 32), 1),
            "timeReduction": round(random.uniform(22, 40), 1),
            "maintenanceSavings": round(random.uniform(10, 20), 1),
        },
    }


# ─── Dispatch Delivery & Notifications ───
@api_router.post("/delivery/dispatch")
def dispatch_delivery(payload: dict = None):
    order_id = f"ORD-{random.randint(10000, 99999)}"
    customer = random.choice(CUSTOMER_NAMES)
    rider_names = ["Arjun K", "Priya S", "Rahul M", "Sneha D", "Vikram P", "Ananya R", "Karthik B", "Deepa N"]
    rider = random.choice(rider_names)
    dest = random.choice(LOCATIONS[1:])
    eta = f"{random.randint(15, 45)} min"
    now = datetime.now()

    # Customer notification
    customer_notif = {
        "id": str(uuid.uuid4()),
        "type": "customer",
        "title": "📦 Your order is on the way!",
        "message": f"Order {order_id} has been dispatched. Rider {rider} is heading to {dest['name']}. Estimated arrival: {eta}.",
        "orderId": order_id,
        "customer": customer,
        "rider": rider,
        "destination": dest["name"],
        "eta": eta,
        "timestamp": now.isoformat(),
        "read": False,
        "icon": "package",
    }

    # Admin notification
    admin_notif = {
        "id": str(uuid.uuid4()),
        "type": "admin",
        "title": "🚀 Delivery Dispatched",
        "message": f"Order {order_id} dispatched to {customer} via rider {rider}. Destination: {dest['name']}. ETA: {eta}.",
        "orderId": order_id,
        "customer": customer,
        "rider": rider,
        "destination": dest["name"],
        "eta": eta,
        "timestamp": now.isoformat(),
        "read": False,
        "icon": "truck",
    }

    notifications_store.insert(0, customer_notif)
    notifications_store.insert(0, admin_notif)

    # Keep only last 50 notifications
    while len(notifications_store) > 50:
        notifications_store.pop()

    return {
        "success": True,
        "orderId": order_id,
        "customer": customer,
        "rider": rider,
        "destination": dest["name"],
        "eta": eta,
        "notifications": {
            "customer": customer_notif,
            "admin": admin_notif,
        },
    }


@api_router.get("/notifications")
def get_notifications(type: str = None):
    if type:
        filtered = [n for n in notifications_store if n["type"] == type]
    else:
        filtered = notifications_store
    unread = sum(1 for n in filtered if not n["read"])
    return {
        "notifications": filtered[:20],
        "unreadCount": unread,
        "total": len(filtered),
    }


@api_router.post("/notifications/read")
def mark_notifications_read(payload: dict = None):
    notif_id = payload.get("id") if payload else None
    if notif_id == "all":
        for n in notifications_store:
            n["read"] = True
    elif notif_id:
        for n in notifications_store:
            if n["id"] == notif_id:
                n["read"] = True
                break
    return {"success": True}
