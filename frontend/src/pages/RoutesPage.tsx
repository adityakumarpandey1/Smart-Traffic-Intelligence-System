import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Search, MapPin } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SeverityBadge from "@/components/ui/SeverityBadge";
import SkeletonCard from "@/components/ui/SkeletonCard";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";

interface Route {
  _id?: string; id?: string;
  source: string; destination: string; distance: number; trafficLevel: string; estimatedTime: number;
}

const empty: Route = { source: "", destination: "", distance: 0, trafficLevel: "Low", estimatedTime: 0 };

export default function RoutesPage() {
  const [data, setData] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Route | null>(null);
  const [form, setForm] = useState<Route>(empty);
  const [findForm, setFindForm] = useState({ source: "", destination: "" });
  const [findResult, setFindResult] = useState<any>(null);
  const [finding, setFinding] = useState(false);

  const load = () => {
    setLoading(true);
    api.get("/routes").then((r) => setData(Array.isArray(r.data) ? r.data : [])).catch(() => setData([])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (r: Route) => { setEditing(r); setForm(r); setModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/routes/${editing._id || editing.id}`, form); toast({ title: "Route updated" }); }
      else { await api.post("/routes", form); toast({ title: "Route created" }); }
      setModal(false); load();
    } catch (err: any) {
      toast({ title: "Error", description: err.response?.data?.message || "Failed", variant: "destructive" });
    }
  };

  const handleDelete = async (r: Route) => {
    if (!confirm("Delete this route?")) return;
    try { await api.delete(`/routes/${r._id || r.id}`); toast({ title: "Deleted" }); load(); }
    catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleFind = async (e: React.FormEvent) => {
    e.preventDefault();
    setFinding(true); setFindResult(null);
    try {
      const { data } = await api.post("/routes/find", findForm);
      setFindResult(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.response?.data?.message || "Not found", variant: "destructive" });
    } finally { setFinding(false); }
  };

  return (
    <div className="space-y-8 relative">
      <div><h1 className="text-3xl font-bold text-foreground">Routes</h1><p className="text-muted-foreground mt-1">Manage and discover optimal routes</p></div>

      {/* Find Best Route */}
      <GlassCard>
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2"><Search className="w-5 h-5 text-primary" /> Find Best Route</h3>
        <form onSubmit={handleFind} className="flex flex-col sm:flex-row gap-3">
          <input value={findForm.source} onChange={(e) => setFindForm({ ...findForm, source: e.target.value })} placeholder="Source" className="flex-1 bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
          <input value={findForm.destination} onChange={(e) => setFindForm({ ...findForm, destination: e.target.value })} placeholder="Destination" className="flex-1 bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
          <button type="submit" disabled={finding} className="gradient-btn flex items-center gap-2 disabled:opacity-50 whitespace-nowrap">
            {finding ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <><MapPin className="w-4 h-4" /> Find</>}
          </button>
        </form>

        <AnimatePresence>
          {findResult && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-3 overflow-hidden">
              {findResult.bestRoute && (
                <div className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5">
                  <p className="text-xs text-primary font-semibold mb-1 uppercase tracking-wider">Best Route</p>
                  <p className="text-foreground font-semibold">{findResult.bestRoute.source} → {findResult.bestRoute.destination}</p>
                  <p className="text-sm text-muted-foreground">{findResult.bestRoute.distance} km · {findResult.bestRoute.estimatedTime} min</p>
                </div>
              )}
              {findResult.alternatives?.map((r: any, i: number) => (
                <div key={i} className="p-4 rounded-xl bg-secondary">
                  <p className="text-foreground font-medium">{r.source} → {r.destination}</p>
                  <p className="text-sm text-muted-foreground">{r.distance} km · {r.estimatedTime} min</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* Routes Table */}
      {loading ? (
        <div className="space-y-4">{[1, 2].map((i) => <SkeletonCard key={i} />)}</div>
      ) : data.length === 0 ? (
        <GlassCard><p className="text-muted-foreground text-center py-8">No routes yet.</p></GlassCard>
      ) : (
        <GlassCard className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Source", "Destination", "Distance", "Traffic", "Est. Time", "Actions"].map((h) => (
                  <th key={h} className="text-left px-6 py-4 text-muted-foreground font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((r, i) => (
                <tr key={r._id || r.id || i} className="border-b border-border/50 hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-foreground font-medium">{r.source}</td>
                  <td className="px-6 py-4 text-foreground">{r.destination}</td>
                  <td className="px-6 py-4 text-foreground">{r.distance} km</td>
                  <td className="px-6 py-4"><SeverityBadge level={r.trafficLevel} /></td>
                  <td className="px-6 py-4 text-foreground">{r.estimatedTime} min</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(r)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(r)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* Floating Add */}
      <button onClick={openAdd} className="fixed bottom-8 right-8 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg text-primary-foreground z-50 hover:scale-105 transition-transform" style={{ background: "var(--gradient-primary)" }}>
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-background/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-foreground">{editing ? "Edit Route" : "Add Route"}</h3>
                <button onClick={() => setModal(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Source" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="Destination" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                <input type="number" value={form.distance} onChange={(e) => setForm({ ...form, distance: Number(e.target.value) })} placeholder="Distance (km)" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                <select value={form.trafficLevel} onChange={(e) => setForm({ ...form, trafficLevel: e.target.value })} className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer">
                  <option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
                </select>
                <input type="number" value={form.estimatedTime} onChange={(e) => setForm({ ...form, estimatedTime: Number(e.target.value) })} placeholder="Estimated Time (min)" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                <button type="submit" className="gradient-btn w-full">{editing ? "Update" : "Create"}</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
