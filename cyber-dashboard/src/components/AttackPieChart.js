import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

import { Pie } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

function AttackPieChart({
  attackCount = 0,
  normalCount = 0
}) {

  const total =
    attackCount + normalCount;

  const attackPercent =
    total > 0
      ? (
          (attackCount / total) *
          100
        ).toFixed(1)
      : 0;

  const normalPercent =
    total > 0
      ? (
          (normalCount / total) *
          100
        ).toFixed(1)
      : 0;

  const data = {
    labels: [
      `Attack (${attackPercent}%)`,
      `Normal (${normalPercent}%)`
    ],

    datasets: [
      {
        data: [
          attackCount,
          normalCount
        ],

        backgroundColor: [
          "#ef4444",
          "#22c55e"
        ],

        borderColor: [
          "#b91c1c",
          "#15803d"
        ],

        borderWidth: 3,

        hoverOffset: 25
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    aspectRatio:1,

    plugins: {

      legend: {

        position: "bottom",
        align:"cenetr",

        labels: {
          boxWidth:15,
          color: "#ffffff",
          padding: 20,
          font: {
            size: 14
          }
        }

      },

      tooltip: {

        backgroundColor:
          "#0f172a",

        titleColor:
          "#38bdf8",

        bodyColor:
          "#ffffff",

        borderColor:
          "#38bdf8",

        borderWidth: 1

      }

    }
  };

  return (

    <div
    style={{
        padding:"20px",
        display:"flex",
        flexDirection:"column",
        alignItems:"center"
    }}
>

      <h3
        style={{
          color: "#38bdf8",
          textAlign: "center",
          marginBottom: "20px"
        }}
      >
        Attack vs Normal Traffic
      </h3>

      <div className="chart-container">
  <Pie
    data={data}
    options={options}
  />
</div>

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-around",
          marginTop: "20px"
        }}
      >

        <div
          style={{
            textAlign: "center"
          }}
        >
          <h2
            style={{
              color: "#ef4444",
              margin: 0
            }}
          >
            {attackCount}
          </h2>

          <small>
            Attacks
          </small>
        </div>

        <div
          style={{
            textAlign: "center"
          }}
        >
          <h2
            style={{
              color: "#22c55e",
              margin: 0
            }}
          >
            {normalCount}
          </h2>

          <small>
            Normal
          </small>
        </div>

      </div>

    </div>

  );

}

export default AttackPieChart;