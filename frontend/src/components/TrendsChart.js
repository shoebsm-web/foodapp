import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 shadow-sm">
        <p className="text-xs font-bold font-body text-zinc-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-xs font-body text-zinc-600">{p.name}:</span>
            <span className="text-xs font-bold font-heading">{p.value} users</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function TrendsChart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = data.map((d) => ({
    month: d.month.replace(" 2025", "'25").replace(" 2026", "'26"),
    DoorDash: d.doordash_users,
    "Uber Eats": d.ubereats_users,
  }));

  return (
    <Card className="chart-container border border-zinc-200 shadow-none bg-white" data-testid="trends-chart">
      <CardHeader className="pb-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body">
          6-Month Trend
        </p>
        <CardTitle className="font-heading text-xl font-bold tracking-tight text-zinc-900">
          User Growth Over Time
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#71717a", fontFamily: "IBM Plex Sans" }}
                axisLine={{ stroke: "#e4e4e7" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#71717a", fontFamily: "IBM Plex Sans" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => (
                  <span className="text-xs font-semibold font-body text-zinc-600">{value}</span>
                )}
              />
              <Line
                type="monotone"
                dataKey="DoorDash"
                stroke="#EB1700"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#EB1700", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#EB1700" }}
              />
              <Line
                type="monotone"
                dataKey="Uber Eats"
                stroke="#06C167"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#06C167", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#06C167" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
