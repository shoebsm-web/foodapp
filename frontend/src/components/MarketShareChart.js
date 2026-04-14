import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = { DoorDash: "#EB1700", "Uber Eats": "#06C167" };

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0];
    return (
      <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 shadow-sm">
        <p className="text-xs font-semibold font-body" style={{ color: d.payload.fill }}>
          {d.name}
        </p>
        <p className="text-sm font-bold font-heading text-zinc-900">{d.value.toLocaleString()} users</p>
        <p className="text-xs text-zinc-500">{d.payload.percent}% share</p>
      </div>
    );
  }
  return null;
};

export default function MarketShareChart({ summary }) {
  if (!summary) return null;

  const total = summary.doordash_users + summary.ubereats_users;
  const data = [
    {
      name: "DoorDash",
      value: summary.doordash_users,
      fill: COLORS.DoorDash,
      percent: ((summary.doordash_users / total) * 100).toFixed(1),
    },
    {
      name: "Uber Eats",
      value: summary.ubereats_users,
      fill: COLORS["Uber Eats"],
      percent: ((summary.ubereats_users / total) * 100).toFixed(1),
    },
  ];

  return (
    <Card className="chart-container border border-zinc-200 shadow-none bg-white" data-testid="market-share-chart">
      <CardHeader className="pb-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500 font-body">
          Platform Distribution
        </p>
        <CardTitle className="font-heading text-xl font-bold tracking-tight text-zinc-900">
          Market Share
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => (
                  <span className="text-xs font-semibold font-body text-zinc-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
