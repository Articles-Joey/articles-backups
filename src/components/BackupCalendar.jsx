import { useState } from "react";
import {
    addDays,
    addMonths,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isSameDay,
    isSameMonth,
    startOfMonth,
    startOfWeek,
} from "date-fns";
import {
    Alert,
    Box,
    ButtonBase,
    IconButton,
    Popover,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { useBackupTemplates } from "./hooks/useBackupTemplates";
import { scheduledTemplatesForDay } from "@/lib/schedule";

export default function BackupCalendar({
    today,
    month,
    onMonthChange,
    selectedDay,
    onSelectDay,
}) {
    const [pickerAnchor, setPickerAnchor] = useState(null);
    const pickerOpen = Boolean(pickerAnchor);
    const { templates, isLoading, isError } = useBackupTemplates();
    const firstDay = startOfWeek(startOfMonth(month));
    const days = eachDayOfInterval({
        start: firstDay,
        end: endOfWeek(endOfMonth(month)),
    });
    const weeks = Array.from({ length: days.length / 7 }, (_, index) =>
        days.slice(index * 7, index * 7 + 7),
    );

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 1,
                    mb: 2,
                }}
            >
                <Typography
                    component="h2"
                    variant="h6"
                    aria-live="polite"
                    sx={{ flex: 1, minWidth: 0 }}
                >
                    <ButtonBase
                        onClick={(event) =>
                            setPickerAnchor(event.currentTarget)
                        }
                        aria-label={
                            "Choose month and year, currently " +
                            format(month, "MMMM yyyy")
                        }
                        aria-haspopup="dialog"
                        aria-expanded={pickerOpen}
                        aria-controls={
                            pickerOpen
                                ? "calendar-month-year-picker"
                                : undefined
                        }
                        sx={{
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                            font: "inherit",
                            textAlign: "left",
                            gap: 0.5,
                            "&:hover": { bgcolor: "action.hover" },
                            "&.Mui-focusVisible": {
                                outline: "2px solid",
                                outlineColor: "primary.main",
                            },
                        }}
                    >
                        {format(month, "MMMM yyyy")}
                        <ArrowDropDownIcon />
                    </ButtonBase>
                </Typography>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        ml: "auto",
                        flexShrink: 0,
                    }}
                >
                    <IconButton
                        aria-label="Previous month"
                        onClick={() => onMonthChange(addMonths(month, -1))}
                    >
                        <ChevronLeftIcon />
                    </IconButton>
                    <IconButton
                        aria-label="Next month"
                        onClick={() => onMonthChange(addMonths(month, 1))}
                    >
                        <ChevronRightIcon />
                    </IconButton>
                </Box>
            </Box>
            <Popover
                id="calendar-month-year-picker"
                open={pickerOpen}
                anchorEl={pickerAnchor}
                onClose={() => setPickerAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{
                    paper: {
                        role: "dialog",
                        "aria-label": "Choose month and year",
                        sx: { maxWidth: "calc(100vw - 32px)" },
                    },
                }}
            >
                <DateCalendar
                    value={month}
                    views={["year", "month"]}
                    openTo="year"
                    onChange={(value, selectionState) => {
                        if (!value) return;
                        onMonthChange(startOfMonth(value));
                        if (selectionState === "finish") setPickerAnchor(null);
                    }}
                    sx={{ width: 320, maxWidth: "100%" }}
                />
            </Popover>
            {isError && (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                >
                    Could not load backup schedules.
                </Alert>
            )}
            {isLoading && (
                <Typography
                    role="status"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                >
                    Loading schedules…
                </Typography>
            )}
            <TableContainer>
                <Table
                    aria-label="Backup schedule calendar"
                    size="small"
                    sx={{ tableLayout: "fixed" }}
                >
                    <TableHead>
                        <TableRow>
                            {Array.from({ length: 7 }, (_, index) =>
                                addDays(firstDay, index),
                            ).map((day) => (
                                <TableCell
                                    key={day.getDay()}
                                    align="center"
                                    scope="col"
                                    sx={{ p: 0.5, color: "text.secondary" }}
                                >
                                    <Box
                                        component="abbr"
                                        title={format(day, "EEEE")}
                                        sx={{ textDecoration: "none" }}
                                    >
                                        {format(day, "EEEEE")}
                                    </Box>
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {weeks.map((week) => (
                            <TableRow key={format(week[0], "yyyy-MM-dd")}>
                                {week.map((day) => {
                                    const scheduled = scheduledTemplatesForDay(
                                        templates,
                                        day,
                                        today,
                                    );
                                    const selected = Boolean(
                                        selectedDay &&
                                        isSameDay(day, selectedDay),
                                    );
                                    const current = isSameDay(day, today);
                                    return (
                                        <TableCell
                                            key={format(day, "yyyy-MM-dd")}
                                            sx={{
                                                p: 0.25,
                                                verticalAlign: "top",
                                            }}
                                        >
                                            <ButtonBase
                                                aria-label={
                                                    format(
                                                        day,
                                                        "EEEE, MMMM d, yyyy",
                                                    ) +
                                                    ", " +
                                                    scheduled.length +
                                                    " scheduled backups"
                                                }
                                                aria-pressed={selected}
                                                onClick={() => {
                                                    onSelectDay(day);
                                                    onMonthChange(
                                                        startOfMonth(day),
                                                    );
                                                }}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "stretch",
                                                    justifyContent:
                                                        "flex-start",
                                                    width: "100%",
                                                    minWidth: 0,
                                                    height: { xs: 78, lg: 118 },
                                                    p: { xs: 0.5, lg: 1 },
                                                    borderRadius: 1,
                                                    color: isSameMonth(
                                                        day,
                                                        month,
                                                    )
                                                        ? "text.primary"
                                                        : "text.secondary",
                                                    bgcolor: selected
                                                        ? "action.selected"
                                                        : "transparent",
                                                    border: "1px solid",
                                                    borderColor: selected
                                                        ? "primary.main"
                                                        : "transparent",
                                                    "&:hover": {
                                                        bgcolor: "action.hover",
                                                    },
                                                    "&.Mui-focusVisible": {
                                                        outline: "2px solid",
                                                        outlineColor:
                                                            "primary.main",
                                                        outlineOffset: -2,
                                                    },
                                                }}
                                            >
                                                <Box
                                                    component="span"
                                                    aria-current={
                                                        current
                                                            ? "date"
                                                            : undefined
                                                    }
                                                    sx={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent:
                                                            "center",
                                                        alignSelf: "flex-start",
                                                        width: 26,
                                                        height: 26,
                                                        borderRadius: "50%",
                                                        flexShrink: 0,
                                                        bgcolor: current
                                                            ? "primary.main"
                                                            : "transparent",
                                                        color: current
                                                            ? "primary.contrastText"
                                                            : "inherit",
                                                        fontWeight: current
                                                            ? 700
                                                            : 400,
                                                    }}
                                                >
                                                    {format(day, "d")}
                                                </Box>
                                                {scheduled
                                                    .slice(0, 2)
                                                    .map((template) => (
                                                        <Typography
                                                            key={template.name}
                                                            component="span"
                                                            variant="caption"
                                                            noWrap
                                                            sx={{
                                                                display: {
                                                                    xs: "none",
                                                                    lg: "block",
                                                                },
                                                                textAlign:
                                                                    "left",
                                                                color: "primary.main",
                                                            }}
                                                        >
                                                            {template.name}
                                                        </Typography>
                                                    ))}
                                                {scheduled.length > 0 && (
                                                    <Typography
                                                        component="span"
                                                        variant="caption"
                                                        sx={{
                                                            mt: "auto",
                                                            textAlign: "left",
                                                            color: "text.secondary",
                                                        }}
                                                    >
                                                        {scheduled.length}{" "}
                                                        scheduled
                                                    </Typography>
                                                )}
                                            </ButtonBase>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
