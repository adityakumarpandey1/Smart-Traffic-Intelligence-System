import sys
import json
import joblib
import numpy as np
import os

# ✅ correct model path
BASE_DIR = os.path.dirname(__file__)
model_path = os.path.join(BASE_DIR, "model.pkl")

model = joblib.load(model_path)

# input from Node
data = json.loads(sys.argv[1])

speed_ratio = data["speed_ratio"]
hour = data["hour"]
weather = data["weather"]

# prediction
X = np.array([[speed_ratio, hour, weather]])
prediction = model.predict(X)[0]

# clamp
prediction = max(0, min(100, int(prediction)))

print(json.dumps({
    "prediction": prediction
}))