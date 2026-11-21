import { Box } from "@mui/material";
import { useNavigate } from "react-router";

import ScheduleSwitch from "@/components/ScheduleSwitch";
import StatsGrid from "@/components/StatsGrid";

export default function HomePage() {
    console.log("👋 React Component");

    const navigate = useNavigate();

    return (
        <Box sx={{ p: 0 }}>
            <h1>Welcome Home!</h1>
            <p>The page that holds it all.</p>

            <Box sx={{ display: "flex", flexDirection: "column" }}>
                <a
                    href=""
                    onClick={(e) => {
                        e.preventDefault();
                        navigate("/firstPage");
                    }}
                >
                    First Page
                </a>
                <a
                    href=""
                    onClick={(e) => {
                        e.preventDefault();
                        navigate("/secondPage");
                    }}
                >
                    Second Page
                </a>
            </Box>

            <ScheduleSwitch />

            <StatsGrid />
        </Box>
    );
}
