import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#252423] rounded-sm px-3 py-2 shadow-lg border-0">
        <p className="text-[11px] font-semibold text-white mb-1">Age: {label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2" style={{ backgroundColor: p.color }} />
            <span className="text-[10px] text-[#A19F9D]">{p.name}:</span>
            <span className="text-[11px] font-bold text-white">${p.value.toFixed(0)}</span>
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
    <div className="pbi-visual" data-testid="spending-age-chart">
      <div className="pbi-visual-header">Average Monthly Spend by Age Group</div>
      <div className="pbi-visual-body">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={1} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1DFDD" vertical={false} />
              <XAxis
                dataKey="age_group"
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={{ stroke: "#E1DFDD" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
              <Legend
                verticalAlign="bottom"
                height={28}
                iconType="square"
                iconSize={10}
                formatter={(value) => (
                  <span className="text-[11px] font-semibold text-[#605E5C]">{value}</span>
                )}
              />
              <Bar dataKey="DoorDash" fill="#EB1700" radius={0} />
              <Bar dataKey="Uber Eats" fill="#06C167" radius={0} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
