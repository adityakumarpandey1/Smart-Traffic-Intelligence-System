import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, MapPin, BarChart3 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import api from "@/lib/api";

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<StatCard[]>([
    { label: "Total Predictions", value: "—", icon: Activity, color: "text-primary" },
    { label: "Active Accidents", value: "—", icon: AlertTriangle, color: "text-destructive" },
    { label: "Registered Routes", value: "—", icon: MapPin, color: "text-accent" },
    { label: "Avg Congestion", value: "—", icon: BarChart3, color: "text-warning" },
  ]);

  useEffect(() => {
    const load = async () => {
      try {
        const [hist, acc, routes, analytics] = await Promise.all([
          api.get("/traffic/history").catch(() => ({ data: [] })),
          api.get("/accidents").catch(() => ({ data: [] })),
          api.get("/routes").catch(() => ({ data: [] })),
          api.get("/traffic/analytics?range=24h").catch(() => ({ data: [] })),
        ]);
        const histData = Array.isArray(hist.data) ? hist.data : [];
        const accData = Array.isArray(acc.data) ? acc.data : [];
        const routeData = Array.isArray(routes.data) ? routes.data : [];
        const analyticsData = Array.isArray(analytics.data) ? analytics.data : [];
        const avgCong = analyticsData.length
          ? (analyticsData.reduce((a: number, b: any) => a + (b.avgCongestion || 0), 0) / analyticsData.length).toFixed(1)
          : "—";

        setStats([
          { label: "Total Predictions", value: histData.length, icon: Activity, color: "text-primary" },
          { label: "Active Accidents", value: accData.length, icon: AlertTriangle, color: "text-destructive" },
          { label: "Registered Routes", value: routeData.length, icon: MapPin, color: "text-accent" },
          { label: "Avg Congestion", value: avgCong, icon: BarChart3, color: "text-warning" },
        ]);
      } catch {}
    };
    load();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your traffic intelligence system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => (
          <GlassCard key={i} transition={{ delay: i * 0.1 }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-3xl font-bold text-foreground mt-2">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard>
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Predict Traffic", href: "/predict" },
            { label: "View Analytics", href: "/analytics" },
            { label: "Report Accident", href: "/accidents" },
            { label: "Run Simulation", href: "/simulation" },
          ].map((a) => (
            <a
              key={a.href}
              href={a.href}
              className="p-4 rounded-xl bg-secondary hover:bg-secondary/80 text-center text-sm font-medium text-foreground transition-all hover:scale-[1.02]"
            >
              {a.label}
            </a>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
