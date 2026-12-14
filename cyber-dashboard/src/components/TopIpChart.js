import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";

import {
  Bar
} from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function TopIpChart({

  data = {}

}) {

  const labels =
    Object.keys(data || {});

  const values =
    Object.values(data || {});

  if (
    !labels.length
  ) {

    return (

      <div
        style={{
          height: "350px",
          display: "flex",
          justifyContent:
            "center",
          alignItems:
            "center",
          color: "#94a3b8",
          fontSize: "16px"
        }}
      >
        📡 Waiting for IP traffic data...
      </div>

    );

  }

  const chartData = {

    labels,

    datasets: [

      {

        label:
          "Connections",

        data: values,

        backgroundColor:
          "rgba(0,229,255,0.7)",

        borderColor:
          "#00E5FF",

        borderWidth: 2,

        borderRadius: 8

      }

    ]

  };

  const options = {

    responsive: true,

    maintainAspectRatio:
      false,

    plugins: {

      legend: {

        labels: {

          color: "#ffffff"

        }

      },

      tooltip: {

        backgroundColor:
          "#111827",

        titleColor:
          "#00E5FF",

        bodyColor:
          "#ffffff",

        borderColor:
          "#00E5FF",

        borderWidth: 1

      }

    },

    scales: {

      x: {

        ticks: {

          color: "#cbd5e1"

        },

        grid: {

          color:
            "rgba(255,255,255,0.05)"

        }

      },

      y: {

        beginAtZero: true,

        ticks: {

          color: "#cbd5e1"

        },

        grid: {

          color:
            "rgba(255,255,255,0.05)"

        }

      }

    }

  };

  return (

    <div
      style={{
        height: "350px",
        padding: "10px"
      }}
    >

      <Bar
        data={chartData}
        options={options}
      />

    </div>

  );

}

export default TopIpChart;