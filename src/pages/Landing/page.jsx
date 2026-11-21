import windowIcon from "../../../public/window.svg";
import globeIcon from "../../../public/globe.svg";
import SimpleLineChart from "./components/SimpleLineChart";
import StatsGrid from "@/components/StatsGrid";
import ScheduleSwitch from "@/components/ScheduleSwitch";
import LocalStorageSizeChart from "./components/LocalStorageSizeChart";
import AwsStorageSizeChart from "./components/AwsStorageSizeChart";
import { Box, Typography } from "@mui/material";
import { useSiteStore } from "@/components/stores/useSiteStore";

export default function Home() {
    const storageLocations = useSiteStore((s) => s.storageLocations);

    return (
        <Box sx={{ width: "100%", p: 0 }}>
            <Box
                component="main"
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                    maxWidth: 1440,
                    mx: "auto",
                    p: 3,
                    "& > div": { minWidth: 0 },
                    "@media (max-width: 900px)": { p: 2 },
                }}
            >
                <ScheduleSwitch />
                <StatsGrid />

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 4 }}>
                    <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
                        <SimpleLineChart />
                    </Box>
                    <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
                        <LocalStorageSizeChart />
                    </Box>
                    <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
                        <AwsStorageSizeChart />
                    </Box>
                </Box>

                <Box>
                    <Typography
                        variant="h4"
                        component="h1"
                        gutterBottom
                    >
                        Storage Locations
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 2,
                            mb: 4,
                        }}
                    >
                        <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
                            <Typography
                                variant="h6"
                                component="h2"
                                gutterBottom
                            >
                                Install Location
                            </Typography>
                            <SimpleLineChart />
                        </Box>
                        {storageLocations &&
                            storageLocations.map((location, index) => (
                                <Box
                                    key={index}
                                    sx={{ flex: "1 1 280px", minWidth: 0 }}
                                >
                                    <Typography
                                        variant="h6"
                                        component="h2"
                                        gutterBottom
                                    >
                                        {location}
                                    </Typography>
                                    <SimpleLineChart />
                                </Box>
                            ))}
                    </Box>
                </Box>
            </Box>

            <Box
                component="footer"
                sx={{
                    minHeight: 50,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2,
                    p: 2,
                    borderTop: "1px solid currentColor",
                }}
            >
                <Box
                    component="a"
                    href="https://github.com/Articles-Joey/articles-backups"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                    <Box
                        component="img"
                        aria-hidden
                        src={windowIcon}
                        alt="Window icon"
                        width={16}
                        height={16}
                        sx={{ flexShrink: 0 }}
                    />
                    View Source Code →
                </Box>
                <Box
                    component="a"
                    href="https://articles.media?utm_source=articles-backups-client&utm_campaign=articles-backups-client"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                    <Box
                        component="img"
                        aria-hidden
                        src={globeIcon}
                        alt="Globe icon"
                        width={16}
                        height={16}
                        sx={{ flexShrink: 0 }}
                    />
                    Go to articles.media →
                </Box>
            </Box>
        </Box>
    );
}
