import { useEffect, useState } from "react";
import GlassCard from "@/components/ui/GlassCard";
import SeverityBadge from "@/components/ui/SeverityBadge";
import SkeletonCard from "@/components/ui/SkeletonCard";
import api from "@/lib/api";

export default function TrafficHistory() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/traffic/history")
      .then((r) => setData(Array.isArray(r.data) ? r.data : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Traffic History</h1>
        <p className="text-muted-foreground mt-1">Past traffic prediction records</p>
      </div>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div>
      ) : data.length === 0 ? (
        <GlassCard><p className="text-muted-foreground text-center py-8">No history records found.</p></GlassCard>
      ) : (
        <GlassCard className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-4 text-muted-foreground font-medium">Location</th>
                <th className="text-left px-6 py-4 text-muted-foreground font-medium">Vehicles</th>
                <th className="text-left px-6 py-4 text-muted-foreground font-medium">Congestion</th>
                <th className="text-left px-6 py-4 text-muted-foreground font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-border/50 hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-foreground font-medium">{row.location}</td>
                  <td className="px-6 py-4 text-foreground">{row.vehicleCount}</td>
                  <td className="px-6 py-4"><SeverityBadge level={row.congestionLevel || "Low"} /></td>
                  <td className="px-6 py-4 text-muted-foreground">{row.timestamp ? new Date(row.timestamp).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}
    </div>
  );
}
