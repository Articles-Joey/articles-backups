import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    IconButton,
    TextField,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useBackupTemplates } from "@/components/hooks/useBackupTemplates";
import { fetchJson } from "@/lib/api";

export default function NewBackupTemplate({
    setNewBackupTemplate,
    onSavingChange,
}) {
    const [name, setName] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const { mutate: mutateTemplates } = useBackupTemplates();

    async function addTemplate(event) {
        event.preventDefault();
        if (!name.trim() || saving) return;
        setSaving(true);
        onSavingChange?.(true);
        setError("");
        try {
            await fetchJson("/api/templates/create", {
                method: "POST",
                body: JSON.stringify({ name: name.trim() }),
            });
            await mutateTemplates();
            setNewBackupTemplate(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
            onSavingChange?.(false);
        }
    }

    return (
        <Card
            component="section"
            variant="outlined"
            aria-labelledby="add-template-title"
            sx={{ p: { xs: 2, md: 3 }, mb: 2 }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 2,
                    mb: 1,
                }}
            >
                <Typography
                    id="add-template-title"
                    component="h2"
                    variant="h6"
                    sx={{ flex: 1 }}
                >
                    Add backup template
                </Typography>
                <IconButton
                    type="button"
                    size="small"
                    aria-label="Close add template"
                    disabled={saving}
                    onClick={() => setNewBackupTemplate(false)}
                    sx={{ ml: "auto", flexShrink: 0 }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 3 }}
            >
                Name your template, then select it from the dropdown to add the
                files or folders you want to back up and choose a schedule.
            </Typography>
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                >
                    {error}
                </Alert>
            )}
            <Box
                component="form"
                onSubmit={addTemplate}
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { sm: "flex-start" },
                    gap: 1.5,
                }}
            >
                <TextField
                    label="Template name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    size="small"
                    fullWidth
                    autoFocus
                    autoComplete="off"
                    disabled={saving}
                />
                <Button
                    type="submit"
                    variant="contained"
                    disabled={!name.trim() || saving}
                    sx={{ flexShrink: 0, minHeight: 40 }}
                >
                    {saving ? "Adding…" : "Add template"}
                </Button>
            </Box>
        </Card>
    );
}
