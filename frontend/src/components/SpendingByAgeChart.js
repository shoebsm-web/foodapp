import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 shadow-sm">
        <p className="text-xs font-bold font-body text-zinc-700 mb-1">Age: {label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: p.color }} />
            <span className="text-xs font-body text-zinc-600">{p.name}:</span>
            <span className="text-xs font-bold font-heading">${p.value.toFixed(0)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function SpendingByAgeChart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = data.map((d) => ({
    age_group: d.age_group,
    DoorDash: d.doordash_avg_spend,
    "Uber Eats": d.ubereats_avg_spend,
  }));

  return (
    <Card className="chart-container border border-zinc-200 shadow-none bg-white" data-testid="spending-age-chart">
      <CardHeader className="pb-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body">
          Average Monthly Spend
        </p>
        <CardTitle className="font-heading text-xl font-bold tracking-tight text-zinc-900">
          Spending by Age Group
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={2} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
              <XAxis
                dataKey="age_group"
                tick={{ fontSize: 11, fill: "#71717a", fontFamily: "IBM Plex Sans" }}
                axisLine={{ stroke: "#e4e4e7" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#71717a", fontFamily: "IBM Plex Sans" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => (
                  <span className="text-xs font-semibold font-body text-zinc-600">{value}</span>
                )}
              />
              <Bar dataKey="DoorDash" fill="#EB1700" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Uber Eats" fill="#06C167" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
