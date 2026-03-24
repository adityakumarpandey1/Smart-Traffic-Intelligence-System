import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import GlassCard from "@/components/ui/GlassCard";
import SkeletonCard from "@/components/ui/SkeletonCard";
import api from "@/lib/api";

export default function Analytics() {
  const [range, setRange] = useState("24h");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    api
      .get(`/traffic/analytics?range=${range}`)
      .then((r) => {
        console.log("Analytics API:", r.data); // DEBUG
        const responseData = r.data?.data || [];
        setData(Array.isArray(responseData) ? responseData : []);
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold">Analytics</h1>

        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="bg-secondary border rounded-xl px-4 py-2"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : data.length === 0 ? (
        <GlassCard>
          <p className="text-center py-6 text-muted-foreground">
            No analytics data available
          </p>
        </GlassCard>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-5">
            {data.map((loc, i) => (
              <GlassCard key={i}>
                <h3 className="font-bold">{loc.location}</h3>

                <p>Total: {loc.totalPredictions}</p>
                <p>Avg: {loc.avgCongestion}</p>
                <p>Max: {loc.maxCongestion}</p>
              </GlassCard>
            ))}
          </div>

          <GlassCard>
            <div className="h-80">
              <ResponsiveContainer>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="location" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgCongestion" fill="#6366f1" />
                  <Bar dataKey="maxCongestion" fill="#22d3ee" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}