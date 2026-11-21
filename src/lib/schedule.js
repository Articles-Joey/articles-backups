import { format } from "date-fns";

export function scheduledTemplatesForDay(templates, day, referenceDate) {
    return templates
        .filter((template) => {
            if (template.schedule_frequency === "Daily") return true;
            if (template.schedule_frequency === "Weekly")
                return day.getDay() === referenceDate.getDay();
            if (template.schedule_frequency === "Monthly")
                return day.getDate() === referenceDate.getDate();
            return false;
        })
        .sort((a, b) =>
            (a.schedule_time || "00:00").localeCompare(
                b.schedule_time || "00:00",
            ),
        );
}

export function scheduleTime(template, day) {
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(template.schedule_time)
        ? template.schedule_time
        : "00:00";
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date(day);
    date.setHours(hours, minutes, 0, 0);
    return format(date, "h:mm a");
}
