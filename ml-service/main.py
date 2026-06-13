import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import numpy as np

app = FastAPI(
    title="Quick Bite ML Predictions API",
    description="Python ML services deployed on Cloud Run to predict ETAs, Cooking Durations, and Table Occupancies.",
    version="1.0.0"
)

# ----------------- DATA MODELS -----------------

class ETARequest(BaseModel):
    distance_km: float
    mode: str  # "Walking" | "Driving"
    traffic_level: str  # "none" | "light" | "heavy"
    current_hour: int

class CookingTimeRequest(BaseModel):
    dish_categories: List[str]
    kitchen_load: int  # number of active orders

class OccupancyRequest(BaseModel):
    day_of_week: int  # 0 (Mon) to 6 (Sun)
    hour_of_day: int
    current_reservations: int

class DemandRequest(BaseModel):
    historical_weekly_orders: List[int]
    upcoming_holiday: bool

# ----------------- API ENDPOINTS -----------------

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "Quick Bite ML Engine"}

@app.post("/predict-eta")
def predict_eta(req: ETARequest):
    """
    Predicts customer commute duration using a linear velocity regression model
    adjusted by traffic coefficient factors.
    """
    # Base speed (km/h)
    if req.mode == "Walking":
        base_speed = 5.0
    elif req.mode == "Driving":
        base_speed = 40.0
    else:
        base_speed = 25.0  # Default average

    # Traffic multiplier (congestion reduces speed)
    traffic_factor = 1.0
    if req.traffic_level == "light":
        traffic_factor = 0.8
    elif req.traffic_level == "heavy":
        traffic_factor = 0.5

    # Peak hour adjustments (8-10 AM, 12-2 PM, 5-7 PM)
    if req.current_hour in [8, 9, 12, 13, 17, 18]:
        traffic_factor *= 0.75

    effective_speed = base_speed * traffic_factor
    # time = distance / speed * 60 minutes
    travel_time_minutes = (req.distance_km / effective_speed) * 60.0

    # Add a variance factor to simulate actual route delays
    travel_time_minutes += np.random.normal(1.0, 0.5)

    return {
        "predicted_commute_minutes": round(max(1.0, travel_time_minutes), 2),
        "effective_speed_kmh": round(effective_speed, 2),
        "traffic_factor_applied": round(traffic_factor, 2)
    }

@app.post("/predict-cooking-time")
def predict_cooking_time(req: CookingTimeRequest):
    """
    Predicts food preparation duration based on complexity weights
    per dish category and active kitchen loading.
    """
    # Category complexity weights in minutes
    weights = {
        "Starters": 8.0,
        "Bowls": 10.0,
        "Sushi": 12.0,
        "Burgers": 15.0,
        "Pizza": 15.0,
        "Pasta": 18.0,
        "Maki Rolls": 14.0,
        "Desserts": 10.0
    }

    # Sum cooking time for items ordered
    base_time = 0.0
    for cat in req.dish_categories:
        base_time = max(base_time, weights.get(cat, 12.0))

    # Add kitchen load coefficient (each active order increases prep time by 1.2 minutes)
    load_penalty = req.kitchen_load * 1.2

    total_cooking_minutes = base_time + load_penalty

    return {
        "predicted_cooking_minutes": round(max(3.0, total_cooking_minutes), 2),
        "base_complexity_minutes": base_time,
        "kitchen_load_penalty_minutes": round(load_penalty, 2)
    }

@app.post("/predict-occupancy")
def predict_occupancy(req: OccupancyRequest):
    """
    Predicts restaurant table utilization occupancy percentage.
    """
    # Peak hours: Lunch (12-14) and Dinner (19-21)
    is_peak_hour = req.hour_of_day in [12, 13, 19, 20]
    
    # Weekends (Fri=4, Sat=5, Sun=6) have higher baselines
    is_weekend = req.day_of_week in [4, 5, 6]

    base_occupancy = 30.0
    if is_peak_hour:
        base_occupancy += 40.0
    if is_weekend:
        base_occupancy += 15.0

    # Reservation density multiplier
    reservation_factor = req.current_reservations * 8.0
    total_occupancy = base_occupancy + reservation_factor

    # Cap occupancy at 100%
    predicted_occupancy_percentage = min(100.0, total_occupancy)

    return {
        "predicted_occupancy_percentage": round(predicted_occupancy_percentage, 1),
        "is_peak_hour": is_peak_hour,
        "is_weekend": is_weekend
    }

@app.post("/predict-demand")
def predict_demand(req: DemandRequest):
    """
    Generates a demand forecast for the next week using a 3-week weighted moving average.
    """
    if len(req.historical_weekly_orders) < 3:
        raise HTTPException(status_code=400, detail="Need at least 3 weeks of historical order volumes.")

    # Weighted moving average of last 3 weeks (weights: 0.5 for most recent, 0.3 for w-2, 0.2 for w-3)
    history = req.historical_weekly_orders[-3:]
    weights = np.array([0.2, 0.3, 0.5])
    
    predicted_volume = np.dot(history, weights)

    # Holiday multiplier (+25% demand)
    if req.upcoming_holiday:
        predicted_volume *= 1.25

    return {
        "forecasted_weekly_orders": int(round(predicted_volume)),
        "seasonal_multiplier_applied": 1.25 if req.upcoming_holiday else 1.0
    }

if __name__ == "__main__":
    import uvicorn
    # Read port from env (default 8080 for Cloud Run compatibility)
    port = int(os.environ.get("PORT", 8080))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
