import { useMemo } from "react";
import { format, addDays } from "date-fns";
import { Alert, Box, Typography } from "@mui/material";
import { useBackupTemplates } from "@/components/hooks/useBackupTemplates";
import { scheduledTemplatesForDay, scheduleTime } from "@/lib/schedule";

export default function Next30DaysList() {
    const today = useMemo(() => new Date(), []);
    const { templates, isLoading, isError } = useBackupTemplates();
    if (isLoading)
        return <Typography role="status">Loading schedules…</Typography>;
    if (isError)
        return <Alert severity="error">Could not load backup schedules.</Alert>;

    return (
        <Box
            component="ul"
            sx={{ listStyle: "none", p: 0, m: 0 }}
        >
            {Array.from({ length: 30 }, (_, index) =>
                addDays(today, index),
            ).map((date) => {
                const scheduled = scheduledTemplatesForDay(
                    templates,
                    date,
                    today,
                );
                return (
                    <Box
                        component="li"
                        key={format(date, "yyyy-MM-dd")}
                        sx={{ mb: 2 }}
                    >
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                        >
                            {format(date, "eeee, MMMM d, yyyy")}
                        </Typography>
                        <Typography
                            variant="body2"
                            color={
                                scheduled.length ? "primary" : "text.secondary"
                            }
                            sx={{ overflowWrap: "anywhere" }}
                        >
                            {scheduled.length
                                ? scheduled.length +
                                  " scheduled: " +
                                  scheduled
                                      .map(
                                          (template) =>
                                              template.name +
                                              " (" +
                                              scheduleTime(template, date) +
                                              ")",
                                      )
                                      .join(", ")
                                : "0 scheduled"}
                        </Typography>
                    </Box>
                );
            })}
        </Box>
    );
}
