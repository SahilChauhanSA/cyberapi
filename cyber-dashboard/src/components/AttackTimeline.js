import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

function AttackTimeline() {

  const [data, setData] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    loadTimeline();

    const interval =
      setInterval(
        loadTimeline,
        30000
      );

    return () =>
      clearInterval(interval);

  }, []);

  const loadTimeline =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        const response =
          await axios.get(
            "http://127.0.0.1:8000/attack-timeline",
            {
              headers: {
                Authorization:
                  `Bearer ${token}`
              }
            }
          );

        const chartData =
          Object.entries(
            response.data || {}
          ).map(
            ([hour, count]) => ({
              hour,
              count
            })
          );

        setData(chartData);

      } catch (error) {

        console.error(
          "Timeline Error:",
          error
        );

      } finally {

        setLoading(false);

      }

    };

  return (

    <div
      className="glass-card"
      style={{
        marginTop: "30px",
        padding: "20px"
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems:
            "center",
          marginBottom:
            "20px"
        }}
      >

        <div>

          <h2
            style={{
              margin: 0,
              color: "#fff"
            }}
          >
            📈 Attack Timeline
          </h2>

          <small
            style={{
              color: "#94a3b8"
            }}
          >
            Attack activity by hour
          </small>

        </div>

        <div
          style={{
            background:
              "#1e293b",
            color:
              "#38bdf8",
            padding:
              "6px 12px",
            borderRadius:
              "20px",
            fontSize:
              "13px",
            fontWeight:
              "bold"
          }}
        >
          {data.length} Records
        </div>

      </div>

      {loading ? (

        <div
          style={{
            textAlign:
              "center",
            padding:
              "40px",
            color:
              "#94a3b8"
          }}
        >
          📡 Loading timeline...
        </div>

      ) : data.length === 0 ? (

        <div
          style={{
            textAlign:
              "center",
            padding:
              "40px",
            color:
              "#94a3b8"
          }}
        >
          No attack data available
        </div>

      ) : (

        <ResponsiveContainer
          width="100%"
          height={350}
        >

          <LineChart
            data={data}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="hour"
              stroke="#94a3b8"
            />

            <YAxis
              stroke="#94a3b8"
            />

            <Tooltip
              contentStyle={{
                background:
                  "#0f172a",
                border:
                  "1px solid #38bdf8",
                borderRadius:
                  "10px",
                color:
                  "#fff"
              }}
            />

            <Line
              type="monotone"
              dataKey="count"
              stroke="#38bdf8"
              strokeWidth={3}
              dot={{
                r: 4
              }}
              activeDot={{
                r: 8
              }}
            />

          </LineChart>

        </ResponsiveContainer>

      )}

    </div>

  );

}

export default AttackTimeline;