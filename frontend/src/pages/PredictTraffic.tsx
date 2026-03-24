import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Activity } from "lucide-react";

// ===== HELPERS =====
const getLevelFromValue = (value: number) => {
  if (value < 40) return "Low";
  if (value < 80) return "Medium";
  return "High";
};

const getCongestionText = (value: number) => {
  if (value < 40) return "🟢 Smooth Traffic";
  if (value < 80) return "🟡 Moderate Traffic";
  return "🔴 Heavy Traffic";
};

const getWeatherText = (code: number) => {
  if (code < 3) return "☀️ Clear";
  if (code < 50) return "⛅ Cloudy";
  return "🌧 Rainy";
};

function getCongestionColor(level: string | number) {
  if (typeof level === "number") {
    level = getLevelFromValue(level);
  }

  const l = level?.toLowerCase();

  if (l?.includes("low"))
    return { text: "text-green-500", bg: "bg-green-500/10 border-green-500/20" };

  if (l?.includes("high"))
    return { text: "text-red-500", bg: "bg-red-500/10 border-red-500/20" };

  return { text: "text-yellow-500", bg: "bg-yellow-500/10 border-yellow-500/20" };
}

export default function PredictTraffic() {
  const [form, setForm] = useState({
    location: "",
    lat: null as number | null,
    lon: null as number | null,
    hour: 12,
  });

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // 🔍 SEARCH API
  const searchLocation = async (query: string) => {
    const apiKey = import.meta.env.VITE_TOMTOM_API_KEY;

    const res = await fetch(
      `https://api.tomtom.com/search/2/search/${query}.json?key=${apiKey}`
    );

    const data = await res.json();
    return data.results || [];
  };

  const handleSearch = async (value: string) => {
    setForm({ ...form, location: value });

    if (value.length > 2) {
      const results = await searchLocation(value);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  // 📍 CURRENT LOCATION
  const handleCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;

        setForm({
          ...form,
          location: "Current Location",
          lat: latitude,
          lon: longitude,
        });

        setSuggestions([]);
      },
      () => {
        toast({
          title: "Error",
          description: "Location permission denied",
          variant: "destructive",
        });
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      let lat = form.lat;
      let lon = form.lon;

      // fallback if user typed manually
      if (!lat || !lon) {
        const results = await searchLocation(form.location);
        if (!results.length) throw new Error("Invalid location");

        lat = results[0].position.lat;
        lon = results[0].position.lon;
      }

      const { data } = await api.post("/traffic", {
          lat,
          lon,
          hour: form.hour, // 🔥 IMPORTANT FIX
        });

      setResult({
        congestion: data.data.congestionLevel,
        speed: data.data.currentSpeed,
        freeSpeed: data.data.freeFlowSpeed,
        weatherCode: data.data.weatherCode,
        location: form.location,
        hour: data.data.hour,
      });

      toast({
        title: "Success",
        description: "Live traffic fetched 🚀",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Traffic fetch failed",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const colors =
    result && result.congestion !== undefined
      ? getCongestionColor(result.congestion)
      : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Predict Traffic</h1>
        <p className="text-muted-foreground mt-1">
          Real-time congestion prediction
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* FORM */}
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label>Location</label>

              <input
                type="text"
                value={form.location}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full p-3 rounded-xl bg-secondary"
                placeholder="Search location..."
                required
              />

              {/* 🔍 Suggestions */}
              {suggestions.length > 0 && (
                <div className="bg-black mt-2 rounded-lg max-h-40 overflow-auto">
                  {suggestions.map((item, i) => (
                    <div
                      key={i}
                      className="p-2 hover:bg-gray-700 cursor-pointer"
                      onClick={() => {
                        setForm({
                          ...form,
                          location: item.address.freeformAddress,
                          lat: item.position.lat,
                          lon: item.position.lon,
                        });
                        setSuggestions([]);
                      }}
                    >
                      {item.address.freeformAddress}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 📍 Current location */}
            <button
              type="button"
              onClick={handleCurrentLocation}
              className="bg-green-500 text-white px-4 py-2 rounded-lg w-full"
            >
              📍 Use Current Location
            </button>

            <div>
              <label>
                Hour: <b>{form.hour}:00</b>
              </label>
              <input
                type="range"
                min={0}
                max={23}
                value={form.hour}
                onChange={(e) =>
                  setForm({ ...form, hour: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gradient-btn w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Activity className="w-4 h-4" />
                  Get Live Traffic
                </>
              )}
            </button>
          </form>
        </GlassCard>

        {/* RESULT */}
        <AnimatePresence>
          {result && colors && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`p-8 rounded-xl border text-center ${colors.bg}`}
            >
              <p>Congestion</p>

              <p className={`text-5xl font-bold ${colors.text}`}>
                {result.congestion}
              </p>

              <p className="mt-2 font-semibold">
                {getCongestionText(result.congestion)}
              </p>

              <div className="mt-4 text-sm space-y-1">
                <p>📍 {result.location}</p>
                <p>🌦 {getWeatherText(result.weatherCode)}</p>
                <p>🚗 Speed: {result.speed} km/h</p>
                <p>⚡ Free Flow: {result.freeSpeed} km/h</p>
                <p>⏰ {result.hour}:00</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}