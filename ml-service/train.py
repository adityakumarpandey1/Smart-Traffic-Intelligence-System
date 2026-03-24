import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import numpy as np

# 🔥 generate more realistic data
np.random.seed(42)

rows = 500

data = {
    "speed_ratio": np.random.uniform(0.1, 1.0, rows),
    "weather": np.random.randint(0, 2, rows),
    "hour": np.random.randint(0, 24, rows),
}

df = pd.DataFrame(data)

# realistic formula
df["congestionLevel"] = (
    (1 - df["speed_ratio"]) * 80 +   # main factor
    df["weather"] * 10 +             # rain adds congestion
    ((df["hour"] >= 8) & (df["hour"] <= 10)) * 10 +   # morning peak
    ((df["hour"] >= 17) & (df["hour"] <= 20)) * 10    # evening peak
)

df["congestionLevel"] = df["congestionLevel"].clip(0, 100)

X = df[["speed_ratio", "weather", "hour"]]
y = df["congestionLevel"]

# 🔥 better model
model = RandomForestRegressor(n_estimators=100)
model.fit(X, y)

joblib.dump(model, "model.pkl")

print("✅ Strong ML model trained!")