import { format } from "date-fns";
import { Alert, Box, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useBackupTemplates } from "./hooks/useBackupTemplates";
import { scheduledTemplatesForDay, scheduleTime } from "@/lib/schedule";

export default function SelectedDateBackups({ date, today, onClose }) {
    const { templates, isLoading, isError } = useBackupTemplates();
    const backups = scheduledTemplatesForDay(templates, date, today);

    return (
        <Box sx={{ width: "100%" }}>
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
                    id="selected-date-title"
                    component="h2"
                    variant="h6"
                    sx={{ fontWeight: 600, flex: 1 }}
                >
                    Selected Date
                </Typography>
                <IconButton
                    aria-label="Deselect date and show upcoming backups"
                    size="small"
                    onClick={onClose}
                    sx={{ ml: "auto", flexShrink: 0 }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>
            <Typography
                variant="subtitle2"
                sx={{ mb: 2 }}
            >
                {format(date, "EEEE, MMMM d, yyyy")}
            </Typography>
            <Box
                aria-live="polite"
                sx={{
                    maxHeight: {
                        md: "calc(var(--app-content-height) - 210px)",
                    },
                    overflowY: { md: "auto" },
                    pr: { md: 1 },
                }}
            >
                {isLoading ? (
                    <Typography
                        role="status"
                        color="text.secondary"
                    >
                        Loading schedules…
                    </Typography>
                ) : isError ? (
                    <Alert severity="error">
                        Could not load backup schedules.
                    </Alert>
                ) : backups.length ? (
                    <Box
                        component="ul"
                        sx={{ listStyle: "none", p: 0, m: 0 }}
                    >
                        {backups.map((template) => (
                            <Box
                                component="li"
                                key={template.name}
                                sx={{ mb: 2 }}
                            >
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontWeight: 600,
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    {template.name}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {scheduleTime(template, date)}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                ) : (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        No backups scheduled for this date.
                    </Typography>
                )}
            </Box>
        </Box>
    );
}
