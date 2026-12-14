import React from "react";
import {
  ComposableMap,
  Geographies,
  Geography
} from "react-simple-maps";

const geoUrl =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function WorldAttackMap({ data = {} }) {

  return (

    <div
      className="glass-card"
      style={{
        marginTop: "20px",
        padding: "20px"
      }}
    >

      <h2
        style={{
          color:"#00E5FF",
          marginBottom:"20px"
        }}
      >
        🌍 Global Attack Map
      </h2>

      <ComposableMap
        projectionConfig={{
          scale: 145
        }}
        style={{
          width:"100%",
          height:"650px"
        }}
      >

        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo)=>{

              const attacks =
                data[geo.properties.name] || 0;

              let color="#1e293b";

              if(attacks>50)
                color="#ef4444";

              else if(attacks>20)
                color="#f97316";

              else if(attacks>0)
                color="#22c55e";

              return(

                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={color}
                  stroke="#475569"
                  style={{
                    default:{
                      outline:"none"
                    },
                    hover:{
                      fill:"#38bdf8",
                      outline:"none"
                    },
                    pressed:{
                      outline:"none"
                    }
                  }}
                />

              );

            })
          }
        </Geographies>

      </ComposableMap>

    </div>

  );

}

export default WorldAttackMap;