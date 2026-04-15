import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = { DoorDash: "#EB1700", "Uber Eats": "#06C167" };

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0];
    return (
      <div className="bg-[#252423] rounded-sm px-3 py-2 shadow-lg border-0">
        <p className="text-[11px] font-semibold" style={{ color: d.payload.fill }}>
          {d.name}
        </p>
        <p className="text-sm font-bold text-white">{d.value.toLocaleString()} users</p>
        <p className="text-[10px] text-[#A19F9D]">{d.payload.percent}% market share</p>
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
    <div className="pbi-visual" data-testid="market-share-chart">
      <div className="pbi-visual-header">Market Share — Platform Distribution</div>
      <div className="pbi-visual-body">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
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
                height={32}
                iconType="square"
                iconSize={10}
                formatter={(value) => (
                  <span className="text-[11px] font-semibold text-[#605E5C]">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
