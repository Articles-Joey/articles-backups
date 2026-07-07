import { useNavigate } from "react-router";

import ScheduleSwitch from "@/components/ScheduleSwitch";
import StatsGrid from "@/components/StatsGrid";

import SimpleLineChart from "./components/SimpleLineChart";
import LocalStorageSizeChart from "./components/LocalStorageSizeChart";
import AwsStorageSizeChart from "./components/AwsStorageSizeChart";
import { Typography } from "@mui/material";

import { useSiteStore } from "@/components/stores/useSiteStore";

export default function HomePage() {

    console.log(
        '👋 React Component',
    );

    const navigate = useNavigate();

    const storageLocations = useSiteStore((s) => s.storageLocations);

    return (
        <div className="page home-page p-4">

            <ScheduleSwitch />

            <StatsGrid />

            <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ flex: 1 }}>
            <SimpleLineChart />
          </div>
          <div style={{ flex: 1 }}>
            <LocalStorageSizeChart />
          </div>
          <div style={{ flex: 1 }}>
            <AwsStorageSizeChart />
          </div>
        </div>

        <div>

          <Typography variant="h4" component="h1" gutterBottom>
            Storage Locations
          </Typography>

          <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem" }}>

            <div style={{ flex: 1 }}>
              <Typography variant="h6" component="h2" gutterBottom>
                Install Location
              </Typography>
              <SimpleLineChart />
            </div>

            {storageLocations && storageLocations.map((location, index) => (
              <div key={index} style={{ flex: 1 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  {location}
                </Typography>
                <SimpleLineChart />
              </div>
            ))}

          </div>

        </div>

        </div>
    );
}