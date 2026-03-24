from fastapi import FastAPI
import numpy as np
import joblib
from pydantic import BaseModel

# ✅ CREATE APP FIRST
app = FastAPI()

# ✅ Load model
model = joblib.load("traffic_model.pkl")

# ✅ Request schema
class TrafficInput(BaseModel):
    location: str
    vehicleCount: int
    weather: str
    hour: int

# ✅ Route
@app.post("/predict")
def predict(data: TrafficInput):
    vehicleCount = data.vehicleCount
    weather = 1 if data.weather == "Rainy" else 0
    hour = data.hour

    input_data = np.array([[vehicleCount, weather, hour]])
    prediction = model.predict(input_data)

    return {
        "predictedCongestion": round(float(prediction[0]))
    }