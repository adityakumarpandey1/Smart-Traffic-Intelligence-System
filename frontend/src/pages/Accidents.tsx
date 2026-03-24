import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SeverityBadge from "@/components/ui/SeverityBadge";
import SkeletonCard from "@/components/ui/SkeletonCard";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";

interface Accident {
  _id?: string;
  id?: string;
  location: string;
  severity: string;
  description: string;
  status: string;
}

const empty: Accident = { location: "", severity: "Low", description: "", status: "Open" };

export default function Accidents() {
  const [data, setData] = useState<Accident[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Accident | null>(null);
  const [form, setForm] = useState<Accident>(empty);

  const load = () => {
    setLoading(true);
    api.get("/accidents")
      .then((r) => setData(Array.isArray(r.data) ? r.data : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (a: Accident) => { setEditing(a); setForm(a); setModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/accidents/${editing._id || editing.id}`, form);
        toast({ title: "Accident updated" });
      } else {
        await api.post("/accidents", form);
        toast({ title: "Accident reported" });
      }
      setModal(false);
      load();
    } catch (err: any) {
      toast({ title: "Error", description: err.response?.data?.message || "Failed", variant: "destructive" });
    }
  };

  const handleDelete = async (a: Accident) => {
    if (!confirm("Delete this accident report?")) return;
    try {
      await api.delete(`/accidents/${a._id || a.id}`);
      toast({ title: "Deleted" });
      load();
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accidents</h1>
          <p className="text-muted-foreground mt-1">Manage accident reports</p>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">{[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}</div>
      ) : data.length === 0 ? (
        <GlassCard><p className="text-muted-foreground text-center py-8">No accident reports.</p></GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {data.map((a, i) => (
            <GlassCard key={a._id || a.id || i} transition={{ delay: i * 0.06 }}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-foreground font-semibold text-lg">{a.location}</h3>
                <SeverityBadge level={a.severity} />
              </div>
              <p className="text-muted-foreground text-sm mb-4">{a.description || "No description"}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground bg-secondary px-3 py-1 rounded-full">{a.status}</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(a)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(a)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Floating Add Button */}
      <button onClick={openAdd} className="fixed bottom-8 right-8 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg text-primary-foreground z-50 hover:scale-105 transition-transform" style={{ background: "var(--gradient-primary)" }}>
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-foreground">{editing ? "Edit Accident" : "Report Accident"}</h3>
                <button onClick={() => setModal(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })} className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3} className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
                <input value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} placeholder="Status" className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
                <button type="submit" className="gradient-btn w-full">{editing ? "Update" : "Report"}</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
