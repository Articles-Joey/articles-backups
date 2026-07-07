import { Box, Container, Typography } from "@mui/material";
import Next30DaysList from "@/components/Next30DaysList";

export default function SchedulePage() {

    return (
        <div className="page schedule-page p-4">

            <Container>

                <Typography sx={{ mb: 3 }} style={{ fontWeight: 600, fontSize: "1.5rem" }}>
                    Upcoming Backups
                </Typography>

                <Next30DaysList />

            </Container>

        </div>
    );
}