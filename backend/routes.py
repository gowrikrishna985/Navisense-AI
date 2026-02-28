"""
Navisense AI - API Routes
Realistic simulation engine for route optimization, traffic prediction,
weather risk, rider fatigue, analytics & carbon metrics.

Design principles:
  • Deterministic-per-interval: each value is seeded by the current
    hour / day / minute-bucket so it stays stable within that window
    instead of jumping on every API call.
  • Correlated metrics: traffic ↔ speed ↔ ETA ↔ fuel, fatigue ↔ hours
    ↔ heart-rate ↔ deliveries, weather ↔ risk score ↔ visibility, etc.
  • Realistic curves: double-peak traffic (morning + evening rush),
    sinusoidal temperature, progressive fatigue, weekly improvement
    trends, weekday / weekend differences.
"""

import random
import math
import time
import uuid
import hashlib
from datetime import datetime, timedelta
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import JSONResponse

api_router = APIRouter()

notifications_store = []

# Simple admin login endpoint
@api_router.post("/admin/login")
async def admin_login(request: Request):
    data = await request.json()
    username = data.get("username")
    password = data.get("password")
    # Hardcoded credentials for demo
    if username == "admin" and password == "navisense123":
        return {"success": True}
    return JSONResponse({"success": False}, status_code=401)

CUSTOMER_NAMES = [
    "Aditya Sharma", "Meera Patel", "Rohan Iyer", "Kavya Nair", "Suresh Kumar",
    "Divya Reddy", "Aryan Gupta", "Lakshmi Menon", "Nikhil Joshi", "Pooja Rao",
]

# ─── Simulated city locations (Bangalore, India) ───
LOCATIONS = [
    {"id": "depot",  "name": "Central Warehouse",   "lat": 12.9716, "lng": 77.5946},
    {"id": "d1",     "name": "Koramangala Drop",     "lat": 12.9352, "lng": 77.6245},
    {"id": "d2",     "name": "Indiranagar Drop",     "lat": 12.9784, "lng": 77.6408},
    {"id": "d3",     "name": "Whitefield Drop",      "lat": 12.9698, "lng": 77.7500},
    {"id": "d4",     "name": "Jayanagar Drop",       "lat": 12.9299, "lng": 77.5838},
    {"id": "d5",     "name": "MG Road Drop",         "lat": 12.9756, "lng": 77.6068},
    {"id": "d6",     "name": "HSR Layout Drop",      "lat": 12.9116, "lng": 77.6389},
    {"id": "d7",     "name": "Electronic City Drop", "lat": 12.8399, "lng": 77.6770},
    {"id": "d8",     "name": "Marathahalli Drop",    "lat": 12.9591, "lng": 77.6974},
    {"id": "d9",     "name": "BTM Layout Drop",      "lat": 12.9166, "lng": 77.6101},
    {"id": "d10",    "name": "Banashankari Drop",    "lat": 12.9255, "lng": 77.5468},
]

# ═══════════════════════════════════════════════════════════════════════
#  Multi-city location database
# ═══════════════════════════════════════════════════════════════════════

CITY_DATA = {
    "bangalore": {
        "name": "Bangalore", "state": "Karnataka", "country": "India",
        "center": {"lat": 12.9716, "lng": 77.5946}, "zoom": 12,
        "locations": LOCATIONS,
    },
    "mumbai": {
        "name": "Mumbai", "state": "Maharashtra", "country": "India",
        "center": {"lat": 19.0760, "lng": 72.8777}, "zoom": 12,
        "locations": [
            {"id": "depot",  "name": "Andheri Warehouse",     "lat": 19.1136, "lng": 72.8697},
            {"id": "d1",     "name": "Bandra Drop",            "lat": 19.0596, "lng": 72.8295},
            {"id": "d2",     "name": "Dadar Drop",             "lat": 19.0178, "lng": 72.8478},
            {"id": "d3",     "name": "Powai Drop",             "lat": 19.1176, "lng": 72.9060},
            {"id": "d4",     "name": "Juhu Drop",              "lat": 19.1075, "lng": 72.8263},
            {"id": "d5",     "name": "Colaba Drop",            "lat": 18.9067, "lng": 72.8147},
            {"id": "d6",     "name": "Kurla Drop",             "lat": 19.0726, "lng": 72.8793},
            {"id": "d7",     "name": "Borivali Drop",          "lat": 19.2307, "lng": 72.8567},
            {"id": "d8",     "name": "Thane Drop",             "lat": 19.2183, "lng": 72.9781},
            {"id": "d9",     "name": "Goregaon Drop",          "lat": 19.1663, "lng": 72.8526},
            {"id": "d10",    "name": "Worli Drop",             "lat": 19.0096, "lng": 72.8179},
        ],
    },
    "delhi": {
        "name": "Delhi", "state": "Delhi NCR", "country": "India",
        "center": {"lat": 28.6139, "lng": 77.2090}, "zoom": 11,
        "locations": [
            {"id": "depot",  "name": "Karol Bagh Warehouse",  "lat": 28.6514, "lng": 77.1907},
            {"id": "d1",     "name": "Connaught Place Drop",   "lat": 28.6315, "lng": 77.2167},
            {"id": "d2",     "name": "Dwarka Drop",            "lat": 28.5921, "lng": 77.0460},
            {"id": "d3",     "name": "Noida Sec 18 Drop",      "lat": 28.5706, "lng": 77.3219},
            {"id": "d4",     "name": "Saket Drop",             "lat": 28.5244, "lng": 77.2066},
            {"id": "d5",     "name": "Rohini Drop",            "lat": 28.7326, "lng": 77.1170},
            {"id": "d6",     "name": "Lajpat Nagar Drop",      "lat": 28.5700, "lng": 77.2373},
            {"id": "d7",     "name": "Gurgaon Drop",           "lat": 28.4595, "lng": 77.0266},
            {"id": "d8",     "name": "Chandni Chowk Drop",     "lat": 28.6506, "lng": 77.2300},
            {"id": "d9",     "name": "Vasant Kunj Drop",       "lat": 28.5195, "lng": 77.1590},
            {"id": "d10",    "name": "Pitampura Drop",         "lat": 28.7041, "lng": 77.1318},
        ],
    },
    "chennai": {
        "name": "Chennai", "state": "Tamil Nadu", "country": "India",
        "center": {"lat": 13.0827, "lng": 80.2707}, "zoom": 12,
        "locations": [
            {"id": "depot",  "name": "T. Nagar Warehouse",    "lat": 13.0418, "lng": 80.2341},
            {"id": "d1",     "name": "Adyar Drop",             "lat": 13.0012, "lng": 80.2565},
            {"id": "d2",     "name": "Anna Nagar Drop",        "lat": 13.0850, "lng": 80.2101},
            {"id": "d3",     "name": "Velachery Drop",          "lat": 12.9815, "lng": 80.2180},
            {"id": "d4",     "name": "OMR Thoraipakkam Drop",  "lat": 12.9322, "lng": 80.2281},
            {"id": "d5",     "name": "Mylapore Drop",          "lat": 13.0368, "lng": 80.2676},
            {"id": "d6",     "name": "Porur Drop",             "lat": 13.0382, "lng": 80.1565},
            {"id": "d7",     "name": "Tambaram Drop",          "lat": 12.9249, "lng": 80.1000},
            {"id": "d8",     "name": "Egmore Drop",            "lat": 13.0732, "lng": 80.2609},
            {"id": "d9",     "name": "Guindy Drop",            "lat": 13.0067, "lng": 80.2206},
            {"id": "d10",    "name": "Chromepet Drop",         "lat": 12.9516, "lng": 80.1462},
        ],
    },
    "hyderabad": {
        "name": "Hyderabad", "state": "Telangana", "country": "India",
        "center": {"lat": 17.3850, "lng": 78.4867}, "zoom": 12,
        "locations": [
            {"id": "depot",  "name": "HITEC City Warehouse",   "lat": 17.4435, "lng": 78.3772},
            {"id": "d1",     "name": "Banjara Hills Drop",      "lat": 17.4156, "lng": 78.4347},
            {"id": "d2",     "name": "Gachibowli Drop",         "lat": 17.4401, "lng": 78.3489},
            {"id": "d3",     "name": "Secunderabad Drop",       "lat": 17.4399, "lng": 78.4983},
            {"id": "d4",     "name": "Madhapur Drop",           "lat": 17.4483, "lng": 78.3915},
            {"id": "d5",     "name": "Ameerpet Drop",           "lat": 17.4375, "lng": 78.4483},
            {"id": "d6",     "name": "Kukatpally Drop",         "lat": 17.4849, "lng": 78.3942},
            {"id": "d7",     "name": "LB Nagar Drop",           "lat": 17.3457, "lng": 78.5522},
            {"id": "d8",     "name": "Charminar Drop",          "lat": 17.3616, "lng": 78.4747},
            {"id": "d9",     "name": "Jubilee Hills Drop",      "lat": 17.4319, "lng": 78.4074},
            {"id": "d10",    "name": "Uppal Drop",              "lat": 17.4065, "lng": 78.5594},
        ],
    },
    "kolkata": {
        "name": "Kolkata", "state": "West Bengal", "country": "India",
        "center": {"lat": 22.5726, "lng": 88.3639}, "zoom": 12,
        "locations": [
            {"id": "depot",  "name": "Salt Lake Warehouse",    "lat": 22.5804, "lng": 88.4174},
            {"id": "d1",     "name": "Park Street Drop",        "lat": 22.5513, "lng": 88.3526},
            {"id": "d2",     "name": "Howrah Drop",              "lat": 22.5958, "lng": 88.2636},
            {"id": "d3",     "name": "New Town Drop",            "lat": 22.5923, "lng": 88.4764},
            {"id": "d4",     "name": "Gariahat Drop",            "lat": 22.5166, "lng": 88.3692},
            {"id": "d5",     "name": "Esplanade Drop",           "lat": 22.5597, "lng": 88.3513},
            {"id": "d6",     "name": "Dum Dum Drop",             "lat": 22.6387, "lng": 88.4302},
            {"id": "d7",     "name": "Jadavpur Drop",            "lat": 22.4992, "lng": 88.3714},
            {"id": "d8",     "name": "Behala Drop",              "lat": 22.4852, "lng": 88.3106},
            {"id": "d9",     "name": "Barasat Drop",             "lat": 22.7220, "lng": 88.4806},
            {"id": "d10",    "name": "Tollygunge Drop",          "lat": 22.4980, "lng": 88.3467},
        ],
    },
}

# Active city (default Bangalore)
_active_city = "bangalore"


def _get_locations(city: str = None):
    """Return locations list for the given city (or the active city)."""
    key = city or _active_city
    return CITY_DATA.get(key, CITY_DATA["bangalore"])["locations"]


def _get_city_info(city: str = None):
    key = city or _active_city
    return CITY_DATA.get(key, CITY_DATA["bangalore"])


# ═══════════════════════════════════════════════════════════════════════
#  City selection API
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/cities")
def list_cities():
    """Return all available cities with their center coordinates."""
    return {
        "cities": [
            {
                "id": cid,
                "name": c["name"],
                "state": c["state"],
                "center": c["center"],
                "zoom": c["zoom"],
                "dropPoints": len(c["locations"]) - 1,
            }
            for cid, c in CITY_DATA.items()
        ],
        "activeCity": _active_city,
    }


@api_router.post("/cities/select")
def select_city(payload: dict = None):
    """Set the active city globally."""
    global _active_city
    city_id = (payload or {}).get("city", "bangalore")
    if city_id not in CITY_DATA:
        return {"success": False, "error": f"Unknown city: {city_id}"}
    _active_city = city_id
    info = CITY_DATA[city_id]
    return {
        "success": True,
        "activeCity": city_id,
        "name": info["name"],
        "center": info["center"],
        "zoom": info["zoom"],
    }

# ─── Rider master data (shift start offsets from midnight, route zone) ───
RIDERS = [
    {"name": "Arjun K",   "shift_start": 7,  "zone": "d1",  "base_rating": 4.7},
    {"name": "Priya S",   "shift_start": 8,  "zone": "d2",  "base_rating": 4.9},
    {"name": "Rahul M",   "shift_start": 7,  "zone": "d3",  "base_rating": 4.4},
    {"name": "Sneha D",   "shift_start": 9,  "zone": "d4",  "base_rating": 4.8},
    {"name": "Vikram P",  "shift_start": 6,  "zone": "d5",  "base_rating": 4.3},
    {"name": "Ananya R",  "shift_start": 8,  "zone": "d6",  "base_rating": 4.6},
    {"name": "Karthik B", "shift_start": 10, "zone": "d7",  "base_rating": 4.5},
    {"name": "Deepa N",   "shift_start": 7,  "zone": "d8",  "base_rating": 4.8},
]


# ═══════════════════════════════════════════════════════════════════════
#  Utility helpers
# ═══════════════════════════════════════════════════════════════════════

def _seed(key: str) -> random.Random:
    """Return a seeded Random instance so the same key always gives the
    same sequence within a given clock-bucket (minute or hour)."""
    h = int(hashlib.md5(key.encode()).hexdigest(), 16)
    return random.Random(h)


def _time_seed(granularity: str = "minute") -> str:
    """Create a seed string based on current time truncated to *granularity*.
    'minute' → stable for 60 s, 'hour' → stable for 3600 s, 'day' → 24 h."""
    now = datetime.now()
    if granularity == "day":
        return now.strftime("%Y-%m-%d")
    if granularity == "hour":
        return now.strftime("%Y-%m-%d-%H")
    return now.strftime("%Y-%m-%d-%H-%M")


def haversine(lat1, lon1, lat2, lon2):
    """Great-circle distance in km between two lat/lng points."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2))
         * math.sin(dlon / 2) ** 2)
    return R * 2 * math.asin(math.sqrt(a))


def _congestion_curve(hour: float, weekday: int) -> float:
    """Realistic double-peak congestion curve (0-100).
    Morning peak ~08:30, evening peak ~18:00.
    Weekends are ~40 % lighter."""
    morning = 45 * math.exp(-0.5 * ((hour - 8.5) / 1.2) ** 2)
    evening = 50 * math.exp(-0.5 * ((hour - 18.0) / 1.5) ** 2)
    midday  = 15 * math.exp(-0.5 * ((hour - 13.0) / 2.0) ** 2)
    base    = 12
    value   = base + morning + evening + midday
    if weekday >= 5:                       # Sat / Sun
        value *= 0.6
    return min(value, 97)


def _temperature_curve(hour: float) -> float:
    """Sinusoidal daily temperature for Bangalore (22-36 °C).
    Peak at ~14:00, trough at ~05:00."""
    return 29 + 7 * math.sin(math.radians((hour - 5) * 15 - 90))


# ═══════════════════════════════════════════════════════════════════════
#  Dashboard Stats  (stable per minute, correlated values)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/dashboard/stats")
def get_dashboard_stats():
    rng = _seed(f"dash-{_time_seed('minute')}")
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    weekday = now.weekday()

    # Active deliveries scale with business hours
    peak_factor = _congestion_curve(hour, weekday) / 60  # 0-1.6 ish
    active = int(20 + 50 * peak_factor + rng.gauss(0, 3))
    active = max(5, min(active, 85))

    # Completed grows through the day
    day_progress = hour / 24.0
    completed = int(320 * day_progress + rng.gauss(0, 10))
    completed = max(0, completed)

    # Correlated metrics
    on_time_rate = round(94.0 + rng.gauss(0, 1.5), 1)
    avg_delivery = round(28 + 6 * (1 - on_time_rate / 100) + rng.gauss(0, 1), 1)
    total_dist = round(completed * rng.uniform(2.2, 3.1), 1)
    fuel_saved = round(total_dist * 0.028 + rng.gauss(0, 0.5), 1)
    co2_reduced = round(fuel_saved * 2.31, 1)          # ~2.31 kg CO₂ per litre
    active_riders = min(len(RIDERS), max(3, int(active / rng.uniform(7, 12))))
    rider_health = round(88 - hour * 0.7 + rng.gauss(0, 2), 1)  # degrades through day

    return {
        "activeDeliveries": active,
        "completedToday": completed,
        "avgDeliveryTime": round(max(15, avg_delivery), 1),
        "onTimeRate": round(max(85, min(99.5, on_time_rate)), 1),
        "fuelSaved": round(max(0, fuel_saved), 1),
        "co2Reduced": round(max(0, co2_reduced), 1),
        "activeRiders": active_riders,
        "riderHealthScore": round(max(60, min(98, rider_health)), 1),
        "totalDistance": round(max(10, total_dist), 1),
        "costSavings": round(fuel_saved * 1.05 + rng.uniform(1, 3), 1),
    }


# ═══════════════════════════════════════════════════════════════════════
#  Live Riders Feed  (positions drift slowly, status depends on time)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/riders")
def get_riders(city: str = None):
    locations = _get_locations(city)
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    riders = []

    for i, r in enumerate(RIDERS):
        rng = _seed(f"rider-{r['name']}-{_time_seed('minute')}")
        zone = next((l for l in locations if l["id"] == r["zone"]), locations[1])
        hrs_since_shift = max(0, hour - r["shift_start"])

        if hrs_since_shift < 0.5 or hrs_since_shift > 10:
            status = "idle"
        elif rng.random() < 0.15:
            status = "returning"
        else:
            status = "delivering"

        fatigue = min(92, hrs_since_shift * 9.5 + rng.gauss(0, 4))
        deliveries_done = max(0, int(hrs_since_shift * 2.8 + rng.gauss(0, 1)))
        speed = round(max(8, 42 - _congestion_curve(hour, now.weekday()) * 0.32 + rng.gauss(0, 3)), 1)

        riders.append({
            "id": f"rider_{i + 1}",
            "name": r["name"],
            "status": status,
            "lat": round(zone["lat"] + rng.gauss(0, 0.003), 6),
            "lng": round(zone["lng"] + rng.gauss(0, 0.003), 6),
            "currentDelivery": f"ORD-{1000 + i * 111 + int(hour) * 7:04d}" if status == "delivering" else None,
            "fatigueLevel": round(max(5, fatigue), 1),
            "deliveriesCompleted": deliveries_done,
            "rating": round(min(5.0, r["base_rating"] + rng.gauss(0, 0.05)), 1),
            "speed": speed,
        })

    return {"riders": riders}


# ═══════════════════════════════════════════════════════════════════════
#  Traffic Prediction  (smooth congestion curve, LSTM-style confidence)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/traffic/predict")
def predict_traffic():
    now = datetime.now()
    weekday = now.weekday()
    rng = _seed(f"traffic-{_time_seed('hour')}")

    hours_data = []
    for h in range(24):
        congestion = _congestion_curve(h, weekday) + rng.gauss(0, 2.5)
        congestion = round(max(5, min(97, congestion)), 1)

        # Speed inversely proportional to congestion
        free_flow_speed = 48                     # km/h in light traffic
        speed = free_flow_speed * (1 - congestion / 130)
        speed = round(max(8, speed + rng.gauss(0, 1.5)), 1)

        # Confidence is higher for near hours, lower for distant ones
        dist_from_now = abs(h - now.hour)
        confidence = 96 - dist_from_now * 1.1 + rng.gauss(0, 0.8)
        confidence = round(max(72, min(99, confidence)), 1)

        hours_data.append({
            "hour": h,
            "label": f"{h:02d}:00",
            "congestionIndex": congestion,
            "predictedSpeed": speed,
            "confidence": confidence,
        })

    # Model accuracy is stable per day
    day_rng = _seed(f"traffic-acc-{_time_seed('day')}")
    accuracy = round(91 + day_rng.gauss(0, 1.2), 1)

    return {
        "predictions": hours_data,
        "modelAccuracy": round(max(87, min(97, accuracy)), 1),
        "lastUpdated": now.isoformat(),
    }


# ═══════════════════════════════════════════════════════════════════════
#  Weather Risk Analysis  (time-correlated, realistic progressions)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/weather/risk")
def get_weather_risk():
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    rng = _seed(f"weather-{_time_seed('hour')}")

    # Pick a "weather theme" for the day (seeded daily)
    day_rng    = _seed(f"weather-day-{_time_seed('day')}")
    theme_roll = day_rng.random()
    if theme_roll < 0.35:
        day_theme = "sunny"
    elif theme_roll < 0.60:
        day_theme = "cloudy"
    elif theme_roll < 0.80:
        day_theme = "rainy"
    else:
        day_theme = "stormy"

    theme_conditions = {
        "sunny":  ["Clear", "Clear", "Partly Cloudy"],
        "cloudy": ["Partly Cloudy", "Overcast", "Overcast"],
        "rainy":  ["Light Rain", "Light Rain", "Heavy Rain", "Overcast"],
        "stormy": ["Heavy Rain", "Thunderstorm", "Heavy Rain", "Light Rain"],
    }
    risk_map = {
        "Clear": 5, "Partly Cloudy": 12, "Overcast": 20,
        "Light Rain": 45, "Heavy Rain": 75, "Thunderstorm": 92,
    }

    condition = rng.choice(theme_conditions[day_theme])
    temp = round(_temperature_curve(hour) + rng.gauss(0, 1), 1)
    humidity = int(55 + risk_map[condition] * 0.4 + rng.gauss(0, 4))
    wind = round(5 + risk_map[condition] * 0.25 + rng.gauss(0, 2), 1)
    visibility = round(max(0.5, 10 - risk_map[condition] * 0.08 + rng.gauss(0, 0.5)), 1)

    # Forecast smoothly evolves from current
    forecast = []
    prev_cond = condition
    for i in range(1, 7):
        f_rng = _seed(f"weather-fc-{_time_seed('hour')}-{i}")
        if f_rng.random() < 0.7:
            fc_cond = prev_cond
        else:
            fc_cond = f_rng.choice(theme_conditions[day_theme])
        prev_cond = fc_cond
        forecast.append({
            "time": (now + timedelta(hours=i)).strftime("%H:%M"),
            "condition": fc_cond,
            "riskScore": risk_map[fc_cond] + f_rng.randint(-3, 3),
            "temperature": round(_temperature_curve(hour + i) + f_rng.gauss(0, 1), 1),
        })

    # Alerts only when weather is bad
    alerts = []
    if day_theme in ("rainy", "stormy"):
        if rng.random() < 0.7:
            alerts.append({
                "type": "warning",
                "message": "Heavy rain expected in South Bangalore after 4 PM — plan alternate routes",
                "severity": "high" if day_theme == "stormy" else "medium",
            })

    return {
        "current": {
            "condition": condition,
            "temperature": max(18, min(42, temp)),
            "humidity": max(25, min(99, humidity)),
            "windSpeed": round(max(2, wind), 1),
            "visibility": visibility,
            "riskScore": max(0, min(100, risk_map[condition] + rng.randint(-2, 2))),
        },
        "forecast": forecast,
        "alerts": alerts,
    }


# ═══════════════════════════════════════════════════════════════════════
#  Route Optimization  (real A*/NN heuristic + traffic-aware ETA)
# ═══════════════════════════════════════════════════════════════════════

@api_router.post("/routes/optimize")
def optimize_route(payload: dict = None):
    city = (payload or {}).get("city", None)
    locations = _get_locations(city)
    city_info = _get_city_info(city)

    rng = _seed(f"route-{_time_seed('minute')}-{city or _active_city}")
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    congestion = _congestion_curve(hour, now.weekday())

    num_stops = rng.randint(4, 8)
    stops = rng.sample(locations[1:], min(num_stops, len(locations) - 1))
    depot = locations[0]

    # ── Original (random / insertion-order) distance ──
    original_distance = 0.0
    prev = depot
    for s in stops:
        original_distance += haversine(prev["lat"], prev["lng"], s["lat"], s["lng"])
        prev = s
    original_distance += haversine(prev["lat"], prev["lng"], depot["lat"], depot["lng"])

    # ── Optimized via nearest-neighbour heuristic ──
    optimized_order = []
    remaining = list(stops)
    current = depot
    optimized_distance = 0.0
    while remaining:
        nearest = min(remaining, key=lambda s: haversine(
            current["lat"], current["lng"], s["lat"], s["lng"]))
        optimized_distance += haversine(current["lat"], current["lng"],
                                        nearest["lat"], nearest["lng"])
        optimized_order.append(nearest)
        remaining.remove(nearest)
        current = nearest
    optimized_distance += haversine(current["lat"], current["lng"],
                                    depot["lat"], depot["lng"])

    savings_pct = ((original_distance - optimized_distance) / original_distance) * 100
    savings_pct = max(savings_pct, 4.0)

    # Traffic-aware ETA:  time = distance / effective_speed
    effective_speed = max(10, 42 - congestion * 0.3)       # km/h city avg
    est_minutes = int((optimized_distance / effective_speed) * 60)

    # Fuel & CO₂ correlated with distance
    fuel_per_km = 0.045 + congestion * 0.0003              # litres/km (higher in traffic)
    fuel_saved_litres = round((original_distance - optimized_distance) * fuel_per_km, 2)
    co2_saved_kg = round(fuel_saved_litres * 2.31, 2)

    # Priority scoring: high for perishables / express, low for standard
    priorities = ["high", "medium", "medium", "low"]

    # Build waypoints with realistic per-leg ETA
    waypoints = [{"lat": depot["lat"], "lng": depot["lng"],
                  "name": depot["name"], "type": "depot"}]
    leg_start = depot
    cumulative_min = 0
    for idx, s in enumerate(optimized_order):
        leg_dist = haversine(leg_start["lat"], leg_start["lng"], s["lat"], s["lng"])
        leg_min = int((leg_dist / effective_speed) * 60) + rng.randint(1, 4)
        cumulative_min += leg_min
        waypoints.append({
            "lat": s["lat"], "lng": s["lng"], "name": s["name"], "type": "delivery",
            "eta": f"{cumulative_min} min",
            "priority": rng.choice(priorities),
            "package": f"PKG-{2000 + idx * 137:04d}",
        })
        leg_start = s
    waypoints.append({"lat": depot["lat"], "lng": depot["lng"],
                      "name": "Return to Depot", "type": "return"})

    return {
        "optimizedRoute": waypoints,
        "metrics": {
            "originalDistance": round(original_distance, 2),
            "optimizedDistance": round(optimized_distance, 2),
            "distanceSaved": round(original_distance - optimized_distance, 2),
            "savingsPercent": round(savings_pct, 1),
            "estimatedTime": f"{est_minutes} min",
            "fuelSaved": f"{max(0.1, fuel_saved_litres)} L",
            "co2Reduced": f"{max(0.2, co2_saved_kg)} kg",
        },
        "algorithm": "A* + RL" if congestion > 50 else "Dijkstra + LSTM",
        "reoptimizations": rng.randint(0, 3) if congestion > 40 else 0,
        "city": city_info["name"],
        "center": city_info["center"],
        "zoom": city_info["zoom"],
    }


# ═══════════════════════════════════════════════════════════════════════
#  Rider Fatigue Monitor  (progressive model tied to shift elapsed time)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/riders/fatigue")
def get_fatigue_data():
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    data = []

    for r in RIDERS:
        rng = _seed(f"fatigue-{r['name']}-{_time_seed('minute')}")
        hrs_active = max(0, hour - r["shift_start"])
        if hrs_active > 10:
            hrs_active = 0       # shift over → reset

        # Fatigue = logarithmic build-up  +  delivery load  +  noise
        deliveries = max(0, int(hrs_active * 2.8 + rng.gauss(0, 0.8)))
        breaks_taken = max(0, int(hrs_active / 3))  # ~1 break per 3 hrs
        fatigue_base = 18 * math.log1p(hrs_active) + deliveries * 1.2
        fatigue = fatigue_base - breaks_taken * 8 + rng.gauss(0, 3)
        fatigue = round(max(5, min(95, fatigue)), 1)

        # Heart-rate correlated with fatigue
        resting_hr = 68 + rng.randint(-3, 3)
        heart_rate = int(resting_hr + fatigue * 0.35 + rng.gauss(0, 2))

        if fatigue > 75:
            recommendation = "Mandatory break recommended"
            status = "warning"
        elif fatigue > 50:
            recommendation = "Schedule a break soon"
            status = "caution"
        else:
            recommendation = "Good to continue"
            status = "good"

        data.append({
            "name": r["name"],
            "hoursActive": round(hrs_active, 1),
            "fatigueScore": fatigue,
            "heartRate": max(55, min(130, heart_rate)),
            "deliveriesDone": deliveries,
            "breaksTaken": breaks_taken,
            "recommendation": recommendation,
            "status": status,
        })

    return {
        "riders": sorted(data, key=lambda x: -x["fatigueScore"]),
        "averageFatigue": round(sum(d["fatigueScore"] for d in data) / len(data), 1),
        "ridersNeedingBreak": sum(1 for d in data if d["fatigueScore"] > 70),
    }


# ═══════════════════════════════════════════════════════════════════════
#  Carbon & Sustainability Metrics  (seeded 30-day history with trends)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/carbon/metrics")
def get_carbon_metrics():
    now = datetime.now()
    days = []
    for i in range(30):
        day_date = now - timedelta(days=29 - i)
        day_str  = day_date.strftime("%b %d")
        rng = _seed(f"carbon-{day_date.strftime('%Y-%m-%d')}")
        wd  = day_date.weekday()

        base_deliveries = 280 if wd < 5 else 180
        deliveries = base_deliveries + rng.randint(-30, 30)

        # Emissions trend downward over 30 days (AI improving)
        improvement = i * 0.4                  # kg saved by day-index
        emissions = round(max(20, 65 - improvement + rng.gauss(0, 4)), 1)
        saved     = round(max(2, 10 + improvement * 0.5 + rng.gauss(0, 2)), 1)

        days.append({
            "date": day_str,
            "emissions": emissions,
            "saved": saved,
            "deliveries": deliveries,
        })

    total_emissions = sum(d["emissions"] for d in days)
    total_saved     = sum(d["saved"] for d in days)
    total_deliveries = sum(d["deliveries"] for d in days)

    return {
        "daily": days,
        "totals": {
            "totalEmissions": round(total_emissions, 1),
            "totalSaved": round(total_saved, 1),
            "avgPerDelivery": round(total_emissions / max(1, total_deliveries), 3),
            "treesEquivalent": int(total_saved / 21),   # ~21 kg CO₂ per tree/year
        },
    }


# ═══════════════════════════════════════════════════════════════════════
#  Analytics Overview  (weekly improvement trend, weekday patterns)
# ═══════════════════════════════════════════════════════════════════════

@api_router.get("/analytics/overview")
def get_analytics():
    rng = _seed(f"analytics-{_time_seed('day')}")
    day_labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    # Delivery volume: higher mid-week, lower weekends
    volume_pattern = [310, 340, 360, 350, 330, 210, 190]
    totals   = [v + rng.randint(-20, 20) for v in volume_pattern]
    on_time  = [round(93 + rng.gauss(0, 1.5), 1) for _ in range(7)]
    delayed  = [round(100 - ot, 1) for ot in on_time]

    # Route efficiency improves week-over-week
    before_ai = [round(68 + w * 1.2 + rng.gauss(0, 1.5), 1) for w in range(4)]
    after_ai  = [round(ba + 18 + w * 1.5 + rng.gauss(0, 1), 1)
                 for w, ba in enumerate(before_ai)]

    # Cost analysis correlated
    fuel_reduction = round(22 + rng.gauss(0, 2), 1)
    time_reduction = round(fuel_reduction * 1.1 + rng.gauss(0, 1.5), 1)
    maint_savings  = round(fuel_reduction * 0.55 + rng.gauss(0, 1), 1)

    return {
        "deliveryPerformance": {
            "labels": day_labels,
            "onTime": on_time,
            "delayed": delayed,
            "total": totals,
        },
        "routeEfficiency": {
            "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
            "beforeAI": before_ai,
            "afterAI": [min(99, v) for v in after_ai],
        },
        "costAnalysis": {
            "fuelCostReduction": round(max(10, fuel_reduction), 1),
            "timeReduction": round(max(12, time_reduction), 1),
            "maintenanceSavings": round(max(5, maint_savings), 1),
        },
    }


# ═══════════════════════════════════════════════════════════════════════
#  Dispatch Delivery & Notifications  (realistic ETA based on distance)
# ═══════════════════════════════════════════════════════════════════════

@api_router.post("/delivery/dispatch")
def dispatch_delivery(payload: dict = None):
    city = (payload or {}).get("city", None)
    locations = _get_locations(city)

    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    congestion = _congestion_curve(hour, now.weekday())

    order_id = f"ORD-{int(now.timestamp()) % 100000:05d}"
    customer = random.choice(CUSTOMER_NAMES)
    rider = random.choice(RIDERS)["name"]
    dest = random.choice(locations[1:])
    depot = locations[0]

    # Realistic ETA from warehouse to destination
    dist_km = haversine(depot["lat"], depot["lng"], dest["lat"], dest["lng"])
    eff_speed = max(10, 42 - congestion * 0.3)   # km/h
    eta_min = int((dist_km / eff_speed) * 60) + random.randint(2, 6)
    eta = f"{eta_min} min"

    # Customer notification
    customer_notif = {
        "id": str(uuid.uuid4()),
        "type": "customer",
        "title": "Your order is on the way!",
        "message": (f"Order {order_id} has been dispatched. "
                    f"Rider {rider} is heading to {dest['name']} "
                    f"({dist_km:.1f} km). Estimated arrival: {eta}."),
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
        "title": "Delivery Dispatched",
        "message": (f"Order {order_id} dispatched to {customer} via rider {rider}. "
                    f"Destination: {dest['name']} ({dist_km:.1f} km). ETA: {eta}."),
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
        "distance": f"{dist_km:.1f} km",
        "trafficCondition": (
            "heavy" if congestion > 60 else "moderate" if congestion > 35 else "light"
        ),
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


# ═══════════════════════════════════════════════════════════════════════
#  Admin Panel APIs  — driver / customer / delivery management
# ═══════════════════════════════════════════════════════════════════════

# In-memory stores for admin management
_drivers_store: list[dict] = []
_customers_store: list[dict] = []
_deliveries_log: list[dict] = []

# Seed initial data once
def _init_admin_data():
    if not _drivers_store:
        now = datetime.now()
        for i, r in enumerate(RIDERS):
            _drivers_store.append({
                "id": f"DRV-{i+1:03d}",
                "name": r["name"],
                "phone": f"+91 9{random.randint(100000000, 999999999)}",
                "zone": r["zone"],
                "shiftStart": f"{r['shift_start']:02d}:00",
                "vehicleType": random.choice(["Bike", "Scooter", "E-Bike"]),
                "status": "active",
                "rating": r["base_rating"],
                "totalDeliveries": random.randint(200, 1200),
                "joinedDate": (now - timedelta(days=random.randint(30, 365))).strftime("%Y-%m-%d"),
            })
    if not _customers_store:
        now = datetime.now()
        for i, name in enumerate(CUSTOMER_NAMES):
            _customers_store.append({
                "id": f"CUST-{i+1:03d}",
                "name": name,
                "email": f"{name.split()[0].lower()}@example.com",
                "phone": f"+91 8{random.randint(100000000, 999999999)}",
                "address": random.choice(LOCATIONS[1:])["name"],
                "totalOrders": random.randint(5, 80),
                "status": "active",
                "joinedDate": (now - timedelta(days=random.randint(10, 300))).strftime("%Y-%m-%d"),
            })

_init_admin_data()


# ── Drivers CRUD ──

@api_router.get("/admin/drivers")
def admin_list_drivers():
    return {"drivers": _drivers_store, "total": len(_drivers_store)}


@api_router.post("/admin/drivers")
def admin_add_driver(payload: dict = None):
    payload = payload or {}
    new_id = f"DRV-{len(_drivers_store)+1:03d}"
    driver = {
        "id": new_id,
        "name": payload.get("name", "New Driver"),
        "phone": payload.get("phone", ""),
        "zone": payload.get("zone", "d1"),
        "shiftStart": payload.get("shiftStart", "08:00"),
        "vehicleType": payload.get("vehicleType", "Bike"),
        "status": "active",
        "rating": 4.5,
        "totalDeliveries": 0,
        "joinedDate": datetime.now().strftime("%Y-%m-%d"),
    }
    _drivers_store.append(driver)
    return {"success": True, "driver": driver}


@api_router.put("/admin/drivers/{driver_id}")
def admin_update_driver(driver_id: str, payload: dict = None):
    payload = payload or {}
    for d in _drivers_store:
        if d["id"] == driver_id:
            for key in ("name", "phone", "zone", "shiftStart", "vehicleType", "status"):
                if key in payload:
                    d[key] = payload[key]
            return {"success": True, "driver": d}
    return {"success": False, "error": "Driver not found"}


@api_router.delete("/admin/drivers/{driver_id}")
def admin_delete_driver(driver_id: str):
    for i, d in enumerate(_drivers_store):
        if d["id"] == driver_id:
            _drivers_store.pop(i)
            return {"success": True}
    return {"success": False, "error": "Driver not found"}


# ── Customers CRUD ──

@api_router.get("/admin/customers")
def admin_list_customers():
    return {"customers": _customers_store, "total": len(_customers_store)}


@api_router.post("/admin/customers")
def admin_add_customer(payload: dict = None):
    payload = payload or {}
    new_id = f"CUST-{len(_customers_store)+1:03d}"
    customer = {
        "id": new_id,
        "name": payload.get("name", "New Customer"),
        "email": payload.get("email", ""),
        "phone": payload.get("phone", ""),
        "address": payload.get("address", ""),
        "totalOrders": 0,
        "status": "active",
        "joinedDate": datetime.now().strftime("%Y-%m-%d"),
    }
    _customers_store.append(customer)
    return {"success": True, "customer": customer}


@api_router.put("/admin/customers/{customer_id}")
def admin_update_customer(customer_id: str, payload: dict = None):
    payload = payload or {}
    for c in _customers_store:
        if c["id"] == customer_id:
            for key in ("name", "email", "phone", "address", "status"):
                if key in payload:
                    c[key] = payload[key]
            return {"success": True, "customer": c}
    return {"success": False, "error": "Customer not found"}


@api_router.delete("/admin/customers/{customer_id}")
def admin_delete_customer(customer_id: str):
    for i, c in enumerate(_customers_store):
        if c["id"] == customer_id:
            _customers_store.pop(i)
            return {"success": True}
    return {"success": False, "error": "Customer not found"}


# ── Delivery Log (read-only, auto-populated from dispatches) ──

@api_router.get("/admin/deliveries")
def admin_delivery_log():
    """Return recent deliveries from notification store as a log."""
    log = []
    seen = set()
    for n in notifications_store:
        oid = n.get("orderId")
        if oid and oid not in seen and n.get("type") == "admin":
            seen.add(oid)
            log.append({
                "orderId": oid,
                "customer": n.get("customer"),
                "rider": n.get("rider"),
                "destination": n.get("destination"),
                "eta": n.get("eta"),
                "dispatchedAt": n.get("timestamp"),
                "status": "in-transit",
            })
    return {"deliveries": log, "total": len(log)}


# ── Admin overview stats ──

@api_router.get("/admin/overview")
def admin_overview():
    now = datetime.now()
    hour = now.hour + now.minute / 60.0
    rng = _seed(f"admin-{_time_seed('minute')}")

    active_drivers = sum(1 for d in _drivers_store if d["status"] == "active")
    active_customers = sum(1 for c in _customers_store if c["status"] == "active")
    total_deliveries_today = int(180 * (hour / 24) + rng.gauss(0, 8))

    return {
        "totalDrivers": len(_drivers_store),
        "activeDrivers": active_drivers,
        "totalCustomers": len(_customers_store),
        "activeCustomers": active_customers,
        "deliveriesToday": max(0, total_deliveries_today),
        "pendingOrders": rng.randint(5, 25),
        "revenueToday": round(total_deliveries_today * rng.uniform(45, 75), 0),
        "activeCity": CITY_DATA.get(_active_city, {}).get("name", "Bangalore"),
        "activeCityId": _active_city,
    }
