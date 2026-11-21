import { fetchJson } from "@/lib/api";
import {
    isAbsoluteSourceLocation,
    normalizeSourceLocation,
} from "@/lib/sourceLocations";
import { apiFetch as fetch } from "@/lib/api";
import { useEffect, useState } from "react";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { parse, format, isValid } from "date-fns";

import { useBackupTemplates } from "@/components/hooks/useBackupTemplates";
import { Delete } from "@mui/icons-material";
import { Alert, Box, Typography, Button, TextField } from "@mui/material";

export default function BackupTemplateListItem({
    backupTemplate,
    setBackupTemplate,
    onSourceSavingChange,
    onPendingSourceChange,
}) {
    const [newBackupTemplateLocation, setNewBackupTemplateLocation] =
        useState("");
    const normalizedLocation = normalizeSourceLocation(
        newBackupTemplateLocation,
    );
    const validLocation = isAbsoluteSourceLocation(normalizedLocation);
    const [isSavingSources, setIsSavingSources] = useState(false);
    const [sourceError, setSourceError] = useState("");

    const {
        templates,
        // isLoading: templatesIsLoading,
        // isError,
        mutate: mutateTemplates,
    } = useBackupTemplates();

    async function saveSourceLocations(locations) {
        if (!backupTemplate?.name || isSavingSources) return;
        const updated = { ...backupTemplate, locations };
        setIsSavingSources(true);
        onSourceSavingChange?.(true);
        setSourceError("");
        try {
            await fetchJson("/api/templates/edit", {
                method: "POST",
                body: JSON.stringify({
                    fileName: backupTemplate.name + ".json",
                    locations,
                }),
            });
            await mutateTemplates(
                (current) => ({
                    ...current,
                    templates: (current?.templates || templates).map(
                        (template) =>
                            template.name === updated.name ? updated : template,
                    ),
                }),
                { revalidate: false },
            );
            setBackupTemplate((current) =>
                current?.name === updated.name ? updated : current,
            );
            setNewBackupTemplateLocation("");
            onPendingSourceChange?.(false);
        } catch (error) {
            setSourceError(error.message);
        } finally {
            setIsSavingSources(false);
            onSourceSavingChange?.(false);
        }
    }

    useEffect(() => {
        if (backupTemplate && templates) {
            setBackupTemplate(
                templates.find((obj) => obj.name == backupTemplate?.name),
            );
        }
    }, [backupTemplate, templates, setBackupTemplate]);

    const [confirmDelete, setConfirmDelete] = useState(false);

    return (
        <div>
            <Box
                sx={{
                    mb: 3,
                }}
            >
                <Typography sx={{ mb: 1 }}>Templates Details:</Typography>

                <Box sx={{ ml: 2 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                        }}
                    >
                        <Typography sx={{ mr: 2 }}>
                            Name: {backupTemplate?.name}
                        </Typography>

                        <Button
                            size="small"
                            color="primary"
                            sx={{
                                mr: 2,
                            }}
                            onClick={async () => {
                                try {
                                    const res = await fetch(
                                        `/api/open-folder`,
                                        {
                                            method: "POST",
                                            body: JSON.stringify({
                                                folderPath: `${backupTemplate.fullPath}`,
                                            }),
                                        },
                                    );

                                    const data = await res.json();

                                    if (res.ok) {
                                        console.log("Success:", data);
                                    } else {
                                        console.error("Error:", data.error);
                                        alert(`Error: ${data.error}`);
                                    }
                                } catch (err) {
                                    console.error("Unexpected error:", err);
                                    alert("An unexpected error occurred.");
                                }
                            }}
                        >
                            Open
                        </Button>

                        <Button
                            size="small"
                            color="error"
                            sx={{}}
                            onClick={async () => {
                                if (window.confirm("Delete the template?")) {
                                    try {
                                        const res = await fetch(
                                            `/api/templates/delete`,
                                            {
                                                method: "POST",
                                                body: JSON.stringify({
                                                    fileName: `${backupTemplate?.name}.json`,
                                                }),
                                            },
                                        );

                                        const data = await res.json();

                                        if (res.ok) {
                                            console.log("Success:", data);
                                            setBackupTemplate(false);
                                            setNewBackupTemplateLocation("");
                                            mutateTemplates();
                                        } else {
                                            console.error("Error:", data.error);
                                            alert(`Error: ${data.error}`);
                                        }
                                    } catch (err) {
                                        console.error("Unexpected error:", err);
                                        alert("An unexpected error occurred.");
                                    }
                                }

                                // return
                            }}
                        >
                            Delete
                        </Button>
                    </Box>

                    <Typography sx={{ mb: 1 }}>Backup Schedule:</Typography>

                    <Box sx={{ mb: 2 }}>
                        {[
                            { label: "None", value: "None" },
                            { label: "Every Day", value: "Daily" },
                            { label: "Every Week", value: "Weekly" },
                            { label: "Every Month", value: "Monthly" },
                            { label: "Custom", value: "Custom" },
                        ].map((obj) => {
                            return (
                                <Button
                                    key={obj.label}
                                    size="small"
                                    variant={
                                        backupTemplate?.schedule_frequency ===
                                            obj.value ||
                                        (obj.value === "None" &&
                                            !backupTemplate?.schedule_frequency)
                                            ? "contained"
                                            : "outlined"
                                    }
                                    onClick={async () => {
                                        try {
                                            const res = await fetch(
                                                `/api/templates/edit`,
                                                {
                                                    method: "POST",
                                                    headers: {
                                                        "Content-Type":
                                                            "application/json",
                                                    },
                                                    body: JSON.stringify({
                                                        fileName: `${backupTemplate?.name}.json`,
                                                        schedule_frequency:
                                                            obj.value === "None"
                                                                ? false
                                                                : obj.value,
                                                    }),
                                                },
                                            );
                                            const data = await res.json();
                                            if (res.ok) {
                                                setBackupTemplate({
                                                    ...backupTemplate,
                                                    schedule_frequency:
                                                        obj.value === "None"
                                                            ? false
                                                            : obj.value,
                                                });
                                                mutateTemplates();
                                            } else {
                                                alert("Error: " + data.error);
                                            }
                                        } catch (err) {
                                            alert(
                                                "Unexpected error: " +
                                                    err.message,
                                            );
                                        }
                                    }}
                                >
                                    {obj.label}
                                </Button>
                            );
                        })}
                    </Box>

                    {/* Time Picker for backup time */}
                    <Typography sx={{ mb: 1 }}>Backup Time:</Typography>
                    <div>
                        <TimePicker
                            label="Backup Time"
                            value={
                                backupTemplate?.schedule_time
                                    ? parse(
                                          backupTemplate.schedule_time,
                                          "HH:mm",
                                          new Date(),
                                      )
                                    : null
                            }
                            onChange={async (newValue) => {
                                if (!newValue || !isValid(newValue)) return;
                                const newTime = format(newValue, "HH:mm");
                                try {
                                    const res = await fetch(
                                        `/api/templates/edit`,
                                        {
                                            method: "POST",
                                            headers: {
                                                "Content-Type":
                                                    "application/json",
                                            },
                                            body: JSON.stringify({
                                                fileName: `${backupTemplate?.name}.json`,
                                                schedule_time: newTime,
                                            }),
                                        },
                                    );
                                    const data = await res.json();
                                    if (res.ok) {
                                        setBackupTemplate({
                                            ...backupTemplate,
                                            schedule_time: newTime,
                                        });
                                        mutateTemplates();
                                    } else {
                                        alert("Error: " + data.error);
                                    }
                                } catch (err) {
                                    alert("Unexpected error: " + err.message);
                                }
                            }}
                            // ampm={false}
                            sx={{ mb: 0, width: 180 }}
                        />
                    </div>
                    <Typography
                        sx={{ mb: 2, display: "block" }}
                        variant="caption"
                        color="textSecondary"
                    >
                        Defaults to 12:00 AM if not set.
                    </Typography>

                    {/* Fallback text field for time (optional, can be removed) */}
                    {/* <TextField
                        type="time"
                        size="small"
                        value={backupTemplate?.schedule_time || ""}
                        onChange={async (e) => {
                            const newTime = e.target.value;
                            try {
                                const res = await fetch(`/api/templates/edit`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        fileName: `${backupTemplate?.name}.json`,
                                        schedule_time: newTime
                                    })
                                });
                                const data = await res.json();
                                if (res.ok) {
                                    setBackupTemplate({ ...backupTemplate, schedule_time: newTime });
                                    mutateTemplates();
                                } else {
                                    alert('Error: ' + data.error);
                                }
                            } catch (err) {
                                alert('Unexpected error: ' + err.message);
                            }
                        }}
                        sx={{ mb: 2, width: 150 }}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ step: 300 }}
                    /> */}

                    <Typography sx={{ mb: 1 }}>
                        Source files and folders:
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                    >
                        These are the originals to copy. Enter a full path and
                        click Add source. Choose where the backup will be saved
                        in Backup destination below.
                    </Typography>
                    {sourceError && (
                        <Alert
                            severity="error"
                            sx={{ mb: 2 }}
                        >
                            {sourceError}
                        </Alert>
                    )}
                    <Box sx={{ ml: 2 }}>
                        {backupTemplate?.locations?.length ? (
                            <div>
                                {backupTemplate?.locations?.map((location) => {
                                    return (
                                        <Box
                                            key={location}
                                            sx={{ mb: 2 }}
                                        >
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    mr: 1,
                                                }}
                                                aria-label={
                                                    "Remove source " + location
                                                }
                                                disabled={isSavingSources}
                                                onClick={() =>
                                                    saveSourceLocations(
                                                        backupTemplate.locations.filter(
                                                            (value) =>
                                                                value !==
                                                                location,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Delete />
                                            </Button>

                                            {location}
                                        </Box>
                                    );
                                })}
                            </div>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                No source files or folders added yet.
                            </Typography>
                        )}
                    </Box>

                    <Box
                        component="form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (validLocation)
                                saveSourceLocations([
                                    ...(backupTemplate?.locations || []),
                                    normalizedLocation,
                                ]);
                        }}
                        sx={{
                            mt: 2,
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: "flex-start",
                            gap: 1.5,
                        }}
                    >
                        <TextField
                            label="Source path"
                            placeholder="C:/Users/You/Documents"
                            size="small"
                            fullWidth
                            value={newBackupTemplateLocation}
                            disabled={isSavingSources}
                            error={
                                Boolean(normalizedLocation) && !validLocation
                            }
                            helperText={
                                normalizedLocation && !validLocation
                                    ? "Use a full drive path, network share, or absolute folder path."
                                    : "Click Add source to save this path to the template."
                            }
                            onChange={(event) => {
                                setNewBackupTemplateLocation(
                                    event.target.value,
                                );
                                onPendingSourceChange?.(
                                    Boolean(event.target.value.trim()),
                                );
                            }}
                        />
                        <Button
                            type="submit"
                            variant="outlined"
                            disabled={
                                !backupTemplate?.name ||
                                !validLocation ||
                                isSavingSources
                            }
                            sx={{ flexShrink: 0, minHeight: 40 }}
                        >
                            {isSavingSources ? "Saving…" : "Add source"}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </div>
    );
}
