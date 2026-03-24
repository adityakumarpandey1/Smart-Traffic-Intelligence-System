export default function SkeletonCard() {
  return (
    <div className="glass-card p-6 animate-pulse space-y-4">
      <div className="h-4 bg-muted rounded-lg w-3/4" />
      <div className="h-3 bg-muted rounded-lg w-1/2" />
      <div className="h-8 bg-muted rounded-lg w-1/3" />
    </div>
  );
}
