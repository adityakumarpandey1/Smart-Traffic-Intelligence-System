import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SeverityBadge from "@/components/ui/SeverityBadge";
import SkeletonCard from "@/components/ui/SkeletonCard";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";

interface Sim {
  _id?: string;
  id?: string;
  routeId: any; // 🔥 FIXED
  vehicleCount: number;
  avgSpeed: number;
  signalDelay: number;
  accidentReported: boolean;
  congestionLevel: string;
  estimatedTime: number;
}

export default function Simulation() {
  const [sims, setSims] = useState<Sim[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    routeId: "",
    vehicleCount: 100,
    avgSpeed: 40,
    signalDelay: 5,
    accidentReported: false,
  });
  const [result, setResult] = useState<Sim | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // ✅ LOAD SIMULATIONS
  const load = () => {
    setLoading(true);
    api
      .get("/simulation")
      .then((r) => {
        const data = r.data?.data || [];
        setSims(Array.isArray(data) ? data : []);
      })
      .catch(() => setSims([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // ✅ RUN SIMULATION
  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await api.post("/simulation", form);

      const simData = res.data?.data || res.data;
      setResult(simData);

      toast({ title: "Simulation complete 🚀" });
      load();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ DELETE
  const handleDelete = async (s: Sim) => {
    try {
      await api.delete(`/simulation/${s._id || s.id}`);
      toast({ title: "Deleted" });
      load();
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  // ✅ SAFE ROUTE DISPLAY
  const getRouteName = (route: any) => {
    if (!route) return "Unknown";

    if (typeof route === "string") return route;

    if (typeof route === "object") {
      return `${route.source || "Unknown"} → ${
        route.destination || ""
      }`;
    }

    return "Unknown";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Simulation</h1>
        <p className="text-muted-foreground">Run traffic simulations</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* FORM */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Play className="w-5 h-5 text-primary" />
            New Simulation
          </h3>

          <form onSubmit={handleRun} className="space-y-4">
            <input
              value={form.routeId}
              onChange={(e) =>
                setForm({ ...form, routeId: e.target.value })
              }
              placeholder="Route ID"
              className="w-full bg-secondary border rounded-xl px-4 py-3"
              required
            />

            <input
              type="number"
              value={form.vehicleCount}
              onChange={(e) =>
                setForm({
                  ...form,
                  vehicleCount: Number(e.target.value),
                })
              }
              className="w-full bg-secondary border rounded-xl px-4 py-3"
            />

            <button
              type="submit"
              disabled={submitting}
              className="gradient-btn w-full"
            >
              {submitting ? "Running..." : "Run Simulation"}
            </button>
          </form>
        </GlassCard>

        {/* RESULT */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-6"
            >
              <h3 className="mb-2">Result</h3>

              <SeverityBadge level={result.congestionLevel} />

              <p className="text-3xl font-bold mt-2">
                {result.estimatedTime} min
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* LIST */}
      <div>
        <h3 className="mb-4 font-semibold">Past Simulations</h3>

        {loading ? (
          <SkeletonCard />
        ) : sims.length === 0 ? (
          <GlassCard>No simulations yet</GlassCard>
        ) : (
          sims.map((s, i) => (
            <GlassCard key={s._id || i}>
              <div className="flex justify-between">
                <p>Route: {getRouteName(s.routeId)}</p>

                <button onClick={() => handleDelete(s)}>
                  <Trash2 size={16} />
                </button>
              </div>

              <p>{s.estimatedTime} min</p>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}