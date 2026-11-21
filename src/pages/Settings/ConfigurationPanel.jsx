import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    FormControlLabel,
    Stack,
    Switch,
    TextField,
    Typography,
} from "@mui/material";
import { fetchJson } from "@/lib/api";

function fieldValues(variables) {
    return Object.fromEntries(
        variables.map((variable) => [variable.name, variable.value]),
    );
}

export default function ConfigurationPanel() {
    if (!window.electronAPI?.getConfigurationToken) {
        return (
            <Alert severity="info">
                Configuration is available in the desktop app.
            </Alert>
        );
    }
    return <DesktopConfigurationPanel />;
}

function DesktopConfigurationPanel() {
    const [variables, setVariables] = useState([]);
    const [values, setValues] = useState({});
    const [originalValues, setOriginalValues] = useState({});
    const [revision, setRevision] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showSecrets, setShowSecrets] = useState(false);
    const [newName, setNewName] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const dirty = JSON.stringify(values) !== JSON.stringify(originalValues);

    function accept(data) {
        setVariables(data.variables);
        const next = fieldValues(data.variables);
        setValues(next);
        setOriginalValues(next);
        setRevision(data.revision);
    }

    useEffect(() => {
        let active = true;
        fetchJson("/api/configuration")
            .then((data) => {
                if (active) accept(data);
            })
            .catch((error) => {
                if (active) setError(error.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    async function reload() {
        if (dirty && !window.confirm("Discard unsaved configuration changes?"))
            return;
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            accept(await fetchJson("/api/configuration"));
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function save(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");
        try {
            const data = await fetchJson("/api/configuration", {
                method: "POST",
                body: JSON.stringify({
                    values: Object.fromEntries(
                        Object.entries(values).filter(
                            ([name, value]) => value !== originalValues[name],
                        ),
                    ),
                    revision,
                }),
            });
            accept(data);
            setSuccess(
                "Configuration saved. Build settings require a restart or rebuild.",
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setSaving(false);
        }
    }

    function addVariable() {
        const name = newName.trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
            setError(
                "Use letters, numbers, and underscores; start with a letter or underscore.",
            );
            return;
        }
        if (Object.hasOwn(values, name)) {
            setError("That variable already exists.");
            return;
        }
        setVariables((current) => [
            ...current,
            {
                name,
                value: "",
                sensitive: /PASSWORD|SECRET|TOKEN|KEY|CREDENTIAL/i.test(name),
                description: "Saved to .env.local when you submit.",
            },
        ]);
        setValues((current) => ({ ...current, [name]: "" }));
        setNewName("");
        setSuccess("");
        setError("");
    }

    return (
        <Stack
            component="form"
            onSubmit={save}
            spacing={3}
            autoComplete="off"
        >
            <Typography color="text.secondary">
                All keys from .env.sample appear here, along with any extra keys
                from .env.local. Matching local values are filled in; missing
                values stay blank. Submit saves your changes to .env.local.
                Runtime settings apply immediately; build settings require a
                restart or rebuild.
            </Typography>
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}
            {loading ? (
                <Box
                    role="status"
                    sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                >
                    <CircularProgress size={20} />
                    <Typography>Loading configuration…</Typography>
                </Box>
            ) : (
                <>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={showSecrets}
                                onChange={(_, checked) =>
                                    setShowSecrets(checked)
                                }
                            />
                        }
                        label="Show sensitive values"
                    />
                    {variables.map((variable) => (
                        <TextField
                            key={variable.name}
                            label={variable.name}
                            value={values[variable.name] ?? ""}
                            onChange={(event) => {
                                setValues((current) => ({
                                    ...current,
                                    [variable.name]: event.target.value,
                                }));
                                setSuccess("");
                            }}
                            type={
                                variable.sensitive && !showSecrets
                                    ? "password"
                                    : "text"
                            }
                            multiline={
                                !variable.sensitive &&
                                /[\r\n]/.test(values[variable.name] || "")
                            }
                            minRows={
                                /[\r\n]/.test(values[variable.name] || "")
                                    ? 2
                                    : undefined
                            }
                            fullWidth
                            disabled={saving}
                            autoComplete={
                                variable.sensitive ? "new-password" : "off"
                            }
                            placeholder={
                                variable.configured === false
                                    ? "Not configured locally"
                                    : undefined
                            }
                            helperText={
                                (variable.definedInSample &&
                                !variable.configured
                                    ? "Not set in .env.local. "
                                    : "") + variable.description
                            }
                            slotProps={{ inputLabel: { shrink: true } }}
                        />
                    ))}
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        spacing={1.5}
                    >
                        <TextField
                            label="New variable name"
                            value={newName}
                            onChange={(event) => setNewName(event.target.value)}
                            placeholder="MY_APP_SETTING"
                            size="small"
                            fullWidth
                            disabled={saving || revision === null}
                        />
                        <Button
                            type="button"
                            variant="outlined"
                            disabled={
                                saving || revision === null || !newName.trim()
                            }
                            onClick={addVariable}
                            sx={{ flexShrink: 0 }}
                        >
                            Add variable
                        </Button>
                    </Stack>
                </>
            )}
            <Stack
                direction="row"
                spacing={1.5}
            >
                <Button
                    type="submit"
                    variant="contained"
                    disabled={loading || saving || !dirty || revision === null}
                >
                    {saving ? "Saving…" : "Submit configuration"}
                </Button>
                <Button
                    type="button"
                    variant="outlined"
                    disabled={loading || saving}
                    onClick={reload}
                >
                    Reload
                </Button>
            </Stack>
        </Stack>
    );
}
