import { Card, CardContent } from "@/components/ui/card";

export default function MetricCard({ label, value, subtitle, accent, testId }) {
  return (
    <Card
      className="metric-card border border-zinc-200 shadow-none bg-white"
      data-testid={testId}
    >
      <CardContent className="p-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body mb-3">
          {label}
        </p>
        <p
          className="font-heading text-4xl md:text-5xl font-black tracking-tighter"
          style={{ color: accent || "#18181B" }}
        >
          {value}
        </p>
        {subtitle && (
          <p className="text-sm text-zinc-500 font-body mt-2">{subtitle}</p>
        )}
        {accent && (
          <div
            className="w-full h-1 rounded-full mt-4"
            style={{ backgroundColor: accent, opacity: 0.2 }}
          >
            <div
              className="h-full rounded-full"
              style={{ backgroundColor: accent, width: "60%" }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
