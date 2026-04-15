import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#252423] rounded-sm px-3 py-2 shadow-lg border-0">
        <p className="text-[11px] font-semibold text-white mb-1">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-[10px] text-[#A19F9D]">{p.name}:</span>
            <span className="text-[11px] font-bold text-white">{p.value} users</span>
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
    <div className="pbi-visual" data-testid="trends-chart">
      <div className="pbi-visual-header">User Growth — 6 Month Trend</div>
      <div className="pbi-visual-body">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1DFDD" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={{ stroke: "#E1DFDD" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#E1DFDD", strokeDasharray: "3 3" }} />
              <Legend
                verticalAlign="bottom"
                height={28}
                iconType="line"
                iconSize={14}
                formatter={(value) => (
                  <span className="text-[11px] font-semibold text-[#605E5C]">{value}</span>
                )}
              />
              <Line
                type="linear"
                dataKey="DoorDash"
                stroke="#EB1700"
                strokeWidth={2}
                dot={{ r: 3, fill: "#EB1700", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#EB1700" }}
              />
              <Line
                type="linear"
                dataKey="Uber Eats"
                stroke="#06C167"
                strokeWidth={2}
                dot={{ r: 3, fill: "#06C167", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#06C167" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
