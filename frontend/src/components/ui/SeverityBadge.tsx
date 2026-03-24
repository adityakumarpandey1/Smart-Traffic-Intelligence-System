import { cn } from "@/lib/utils";

const variants: Record<string, string> = {
  Low: "bg-success/15 text-success border-success/20",
  Medium: "bg-warning/15 text-warning border-warning/20",
  High: "bg-destructive/15 text-destructive border-destructive/20",
};

export default function SeverityBadge({ level }: { level: string }) {
  return (
    <span className={cn("px-3 py-1 rounded-full text-xs font-semibold border", variants[level] || variants.Low)}>
      {level}
    </span>
  );
}
