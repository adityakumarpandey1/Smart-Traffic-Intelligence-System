import { Bell, User } from "lucide-react";

export default function Navbar({ sidebarWidth }: { sidebarWidth: number }) {
  return (
    <header
      className="fixed top-0 right-0 h-16 border-b border-border bg-background/80 backdrop-blur-xl z-30 flex items-center justify-between px-6"
      style={{ left: sidebarWidth }}
    >
      <h2 className="text-lg font-semibold text-foreground">Smart Traffic Intelligence</h2>
      <div className="flex items-center gap-4">
        <button className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-4 h-4" />
        </button>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
          <User className="w-4 h-4" />
        </div>
      </div>
    </header>
  );
}
