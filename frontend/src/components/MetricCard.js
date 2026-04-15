export default function MetricCard({ label, value, subtitle, accent, testId }) {
  return (
    <div className="pbi-visual relative" data-testid={testId}>
      <div className="pbi-kpi-accent" style={{ backgroundColor: accent }} />
      <div className="pbi-kpi pl-6">
        <p className="pbi-kpi-label">{label}</p>
        <p className="pbi-kpi-value" style={{ color: accent }}>
          {value}
        </p>
        {subtitle && <p className="pbi-kpi-sub">{subtitle}</p>}
      </div>
    </div>
  );
}
