import { useState } from "react";
import { startOfMonth } from "date-fns";
import { Box, Button, Container, Paper, Typography } from "@mui/material";
import BackupCalendar from "@/components/BackupCalendar";
import Next30DaysList from "@/components/Next30DaysList";
import SelectedDateBackups from "@/components/SelectedDateBackups";

export default function SchedulePage() {
    const [today] = useState(() => new Date());
    const [month, setMonth] = useState(() => startOfMonth(today));
    const [selectedDay, setSelectedDay] = useState(null);

    function showToday() {
        setMonth(startOfMonth(today));
        setSelectedDay(today);
    }

    return (
        <Box sx={{ p: 0 }}>
            <Container
                maxWidth="xl"
                sx={{ mt: 3 }}
            >
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "minmax(0, 1fr)",
                            md: "repeat(2, minmax(0, 1fr))",
                            lg: "minmax(0, 3fr) minmax(0, 1fr)",
                        },
                        gap: 3,
                        alignItems: "start",
                    }}
                >
                    <Paper
                        component="section"
                        variant="outlined"
                        aria-labelledby="backup-calendar-title"
                        sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 } }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                                gap: 2,
                                mb: 2,
                            }}
                        >
                            <Typography
                                id="backup-calendar-title"
                                component="h1"
                                variant="h6"
                                sx={{ fontWeight: 600, flex: 1 }}
                            >
                                Backup Calendar
                            </Typography>
                            <Button
                                size="small"
                                onClick={showToday}
                                sx={{ ml: "auto", flexShrink: 0 }}
                            >
                                Today
                            </Button>
                        </Box>
                        <BackupCalendar
                            today={today}
                            month={month}
                            onMonthChange={setMonth}
                            selectedDay={selectedDay}
                            onSelectDay={setSelectedDay}
                        />
                    </Paper>
                    <Paper
                        component="section"
                        variant="outlined"
                        aria-labelledby={
                            selectedDay
                                ? "selected-date-title"
                                : "upcoming-backups-title"
                        }
                        sx={{ minWidth: 0, p: 2 }}
                    >
                        {selectedDay ? (
                            <SelectedDateBackups
                                date={selectedDay}
                                today={today}
                                onClose={() => setSelectedDay(null)}
                            />
                        ) : (
                            <>
                                <Typography
                                    id="upcoming-backups-title"
                                    component="h2"
                                    variant="h6"
                                    sx={{ mb: 3, fontWeight: 600 }}
                                >
                                    Upcoming Backups
                                </Typography>
                                <Box
                                    sx={{
                                        maxHeight: {
                                            md: "calc(var(--app-content-height) - 170px)",
                                        },
                                        overflowY: { md: "auto" },
                                        pr: { md: 1 },
                                    }}
                                >
                                    <Next30DaysList />
                                </Box>
                            </>
                        )}
                    </Paper>
                </Box>
            </Container>
        </Box>
    );
}
