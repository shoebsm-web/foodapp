import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#252423] rounded-sm px-3 py-2 shadow-lg border-0">
        <p className="text-[11px] font-semibold text-white mb-1">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2 h-2" style={{ backgroundColor: p.color }} />
            <span className="text-[10px] text-[#A19F9D]">{p.name}:</span>
            <span className="text-[11px] font-bold text-white">{p.value} users</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function CityDistributionChart({ data }) {
  if (!data || data.length === 0) return null;

  const chartData = data.slice(0, 8).map((d) => ({
    city: d.city,
    DoorDash: d.doordash_users,
    "Uber Eats": d.ubereats_users,
  }));

  return (
    <div className="pbi-visual" data-testid="city-distribution-chart">
      <div className="pbi-visual-header">Users by City — Geographic Breakdown</div>
      <div className="pbi-visual-body">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={1} barSize={12} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E1DFDD" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={{ stroke: "#E1DFDD" }}
                tickLine={false}
              />
              <YAxis
                dataKey="city"
                type="category"
                tick={{ fontSize: 10, fill: "#605E5C" }}
                axisLine={false}
                tickLine={false}
                width={80}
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
