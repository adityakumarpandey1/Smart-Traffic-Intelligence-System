import pandas as pd

# load dataset (SAFE VERSION)
df = pd.read_csv(
    "data.csv",   # 👈 make sure filename is correct
    usecols=["Severity", "Start_Time", "Weather_Condition"],
    nrows=100000  # 🔥 prevents crash
)

# drop missing
df = df.dropna()

# 🕒 FIXED datetime parsing
df["hour"] = pd.to_datetime(df["Start_Time"], errors="coerce").dt.hour

# drop rows where hour failed
df = df.dropna()

# 🌧 weather → flag
def weather_to_flag(w):
    w = str(w).lower()
    if "rain" in w or "storm" in w or "snow" in w:
        return 1
    return 0

df["weather"] = df["Weather_Condition"].apply(weather_to_flag)

# 🚦 severity → congestion
df["congestion"] = df["Severity"] * 25

# ⚡ pseudo speed ratio
df["speed_ratio"] = 1 - (df["congestion"] / 100)

# final columns
df = df[["speed_ratio", "hour", "weather", "congestion"]]

# save
df.to_csv("cleaned_data.csv", index=False)

print("✅ Cleaned dataset saved!")