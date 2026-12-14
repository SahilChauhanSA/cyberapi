import React from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from "recharts";

function CountryChart({ data = {} }) {

  const chartData = Object.entries(data || {})
    .map(([country, count]) => ({
      country,
      count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const colors = [
    "#ef4444",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#84cc16"
  ];

  if (chartData.length === 0) {
    return (
      <div
        style={{
          padding: "30px",
          textAlign: "center",
          color: "#94a3b8"
        }}
      >
        🌍 No country attack data available
      </div>
    );
  }

  return (

    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px"
        }}
      >

        <div>

          <h3
            style={{
              margin: 0,
              color: "#fff"
            }}
          >
            🌎 Attack Sources
          </h3>

          <small
            style={{
              color: "#94a3b8"
            }}
          >
            Top attacking countries
          </small>

        </div>

        <div
          style={{
            background: "#1e293b",
            color: "#38bdf8",
            padding: "6px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "bold"
          }}
        >
          {chartData.length} Countries
        </div>

      </div>

      <ResponsiveContainer
        width="100%"
        height={350}
      >

        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 50
          }}
        >

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
          />

          <XAxis
            dataKey="country"
            stroke="#94a3b8"
            angle={-25}
            textAnchor="end"
            height={70}
          />

          <YAxis
            stroke="#94a3b8"
          />

          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #38bdf8",
              borderRadius: "10px",
              color: "#fff"
            }}
          />

          <Bar
            dataKey="count"
            radius={[8, 8, 0, 0]}
          >

            {chartData.map(
              (entry, index) => (
                <Cell
                  key={index}
                  fill={
                    colors[
                      index %
                      colors.length
                    ]
                  }
                />
              )
            )}

          </Bar>

        </BarChart>

      </ResponsiveContainer>

    </div>

  );

}

export default CountryChart;