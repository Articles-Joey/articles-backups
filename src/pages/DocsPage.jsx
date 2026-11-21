import {
    Box,
    Container,
    Link,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router";

const endpoints = [
    [
        "GET",
        "/api/configuration",
        "List all .env.sample keys plus extra .env.local keys, matching local values, and a revision.",
    ],
    [
        "POST",
        "/api/configuration",
        "Save { values, revision }. Requires the app’s X-Configuration-Token header.",
    ],
    ["GET", "/api/templates/list", "List saved templates."],
    ["POST", "/api/templates/create", "Create a template: name."],
    [
        "POST",
        "/api/templates/edit",
        "Update fileName with locations, schedule_frequency, or schedule_time.",
    ],
    ["POST", "/api/templates/delete", "Delete a template: fileName."],
    [
        "GET",
        "/api/backups/list",
        "List backups; optional storageLocations query contains a JSON array of absolute paths.",
    ],
    [
        "POST",
        "/api/backups/create",
        "Copy sources: backupTemplate { name, locations }, downloadLocation. Returns folder and backup metadata.",
    ],
    [
        "POST",
        "/api/backups/compress",
        "Create data.zip: folderPath. Compress before encrypting.",
    ],
    [
        "POST",
        "/api/backups/decompress",
        "Restore data.zip into the data folder: folderPath. Decrypt encrypted backups first.",
    ],
    ["POST", "/api/backups/encrypt", "Encrypt backup contents: folderPath."],
    [
        "POST",
        "/api/backups/star",
        "Toggle a favorite: filePath pointing to details.json.",
    ],
    ["POST", "/api/backups/delete", "Permanently delete a backup: folderPath."],
    [
        "POST",
        "/api/file-encrypt, /api/file-decrypt",
        "Encrypt or decrypt contents: filePath (absolute file or backup folder path).",
    ],
    ["GET", "/api/aws/version", "Check whether the AWS CLI is available."],
    [
        "GET / POST",
        "/api/aws/list",
        "List S3 files: s3Uri in the query for GET or JSON body for POST.",
    ],
    [
        "POST",
        "/api/aws/upload",
        "Upload a backup: localPath, s3Uri, templatePath.",
    ],
    [
        "GET",
        "/api/install-location, /api/documents-location",
        "Return the app data location or Documents folder as { path }.",
    ],
    [
        "GET",
        "/api/open-backups, /api/open-backup-templates",
        "Open the default backup or template folder.",
    ],
    ["POST", "/api/open-folder", "Open a local folder: folderPath."],
    ["GET", "/api/test", "Check that the local API is responding."],
];

const example = JSON.stringify(
    {
        backupTemplate: {
            name: "Documents",
            locations: ["C:/Users/You/Documents"],
        },
        downloadLocation: "D:/Backup Storage",
    },
    null,
    2,
);

export default function DocsPage() {
    return (
        <Container
            component="main"
            maxWidth="lg"
            sx={{ py: 4 }}
        >
            <Stack spacing={4}>
                <Box>
                    <Typography
                        component="h1"
                        variant="h4"
                        gutterBottom
                    >
                        Articles Backups Docs
                    </Typography>
                    <Typography color="text.secondary">
                        Manage local backups, save reusable templates, compress
                        and encrypt your data, and upload copies to AWS S3.
                    </Typography>
                </Box>

                <Box component="section">
                    <Typography
                        component="h2"
                        variant="h6"
                        gutterBottom
                    >
                        Getting started
                    </Typography>
                    <Box
                        component="ol"
                        sx={{ pl: 3, m: 0, "& li": { mb: 1 } }}
                    >
                        <li>
                            <Typography>
                                Open{" "}
                                <Link
                                    component={RouterLink}
                                    to="/settings"
                                >
                                    Settings
                                </Link>{" "}
                                to choose an Articles Media, Windows, or iOS
                                theme, add storage locations, set an S3
                                destination, and choose whether the app starts
                                at login. AWS uploads require an installed and
                                configured AWS CLI.
                            </Typography>
                        </li>
                        <li>
                            <Typography>
                                Open{" "}
                                <Link
                                    component={RouterLink}
                                    to="/backups"
                                >
                                    Backups
                                </Link>
                                , create a template, and add the absolute paths
                                of the files or folders you want to copy.
                            </Typography>
                        </li>
                        <li>
                            <Typography>
                                Select a template and destination, choose
                                optional ZIP compression, AES-256-CBC
                                encryption, or S3 upload, then create your
                                backup. You can also favorite backups, open
                                their folders, or delete them.
                            </Typography>
                        </li>
                    </Box>
                    <Typography
                        sx={{ mt: 2 }}
                        color="text.secondary"
                    >
                        Status shows backup totals and storage charts. Schedule
                        previews template schedules; automatic scheduled
                        execution is not currently implemented.
                    </Typography>
                    <Typography
                        sx={{ mt: 1 }}
                        color="text.secondary"
                    >
                        Default backups and templates are stored in the project
                        folder during development and in the app’s user-data
                        folder in packaged builds. Additional destinations use a
                        backups subfolder.
                    </Typography>
                </Box>

                <Box component="section">
                    <Typography
                        component="h2"
                        variant="h6"
                        gutterBottom
                    >
                        Browser access
                    </Typography>
                    <Typography>
                        Choose Open in Browser from the app’s tray menu or
                        Settings → General. The local website normally uses
                        http://127.0.0.1:3000; General settings shows the actual
                        address if that port is occupied. Keep Articles Backups
                        running while using the website.
                    </Typography>
                    <Typography sx={{ mt: 1 }}>
                        For development using the browser as the interface, use
                        npm run start:web. This starts the backend and tray
                        without opening a desktop window. Quit from the tray to
                        stop it. Backups and templates are shared with the
                        desktop app; browser preferences and storage-location
                        selections are saved separately.
                    </Typography>
                    <Typography
                        sx={{ mt: 1 }}
                        color="text.secondary"
                    >
                        Configuration, system startup controls, and Exit
                        Application are available in the desktop window.
                    </Typography>
                </Box>

                <Box component="section">
                    <Typography
                        component="h2"
                        variant="h6"
                        gutterBottom
                    >
                        Local API
                    </Typography>
                    <Typography sx={{ mb: 2 }}>
                        The interface and API run locally at 127.0.0.1,
                        preferring port 3000 and falling back to a free port if
                        needed. Inside Electron, window.electronAPI.getApiUrl()
                        returns the API address. In the browser, the shared API
                        client uses the website’s origin or the development
                        entry’s API address. POST requests accept JSON with
                        Content-Type: application/json. Errors return a
                        non-success HTTP status and an error message in{" "}
                        {"{ error }"}.
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                    >
                        Configuration requests require X-Configuration-Token
                        from window.electronAPI.getConfigurationToken(). The
                        desktop app’s API client adds this header automatically.
                        Configuration remains restricted to the desktop window.
                    </Typography>
                    <TableContainer
                        component={Paper}
                        variant="outlined"
                    >
                        <Table
                            size="small"
                            aria-label="Local API endpoints"
                        >
                            <TableHead>
                                <TableRow>
                                    <TableCell>Method</TableCell>
                                    <TableCell>Endpoint</TableCell>
                                    <TableCell>Usage</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {endpoints.map(
                                    ([method, endpoint, description]) => (
                                        <TableRow key={endpoint}>
                                            <TableCell
                                                sx={{ whiteSpace: "nowrap" }}
                                            >
                                                {method}
                                            </TableCell>
                                            <TableCell
                                                component="th"
                                                scope="row"
                                                sx={{
                                                    fontFamily: "monospace",
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {endpoint}
                                            </TableCell>
                                            <TableCell>{description}</TableCell>
                                        </TableRow>
                                    ),
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Typography sx={{ mt: 2, mb: 1 }}>
                        Example JSON body for POST /api/backups/create:
                    </Typography>
                    <Box
                        component="pre"
                        sx={{
                            m: 0,
                            p: 2,
                            borderRadius: 1,
                            bgcolor: "action.hover",
                            overflowX: "auto",
                            fontSize: "0.875rem",
                        }}
                    >
                        <code>{example}</code>
                    </Box>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                    >
                        Creating through the API copies the sources. To apply
                        optional processing, call compression, encryption, and
                        upload endpoints in that order using the returned
                        folder.
                    </Typography>
                </Box>
            </Stack>
        </Container>
    );
}
