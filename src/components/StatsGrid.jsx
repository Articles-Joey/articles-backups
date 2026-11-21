"use client";

import Paper from "@mui/material/Paper";
import { useTheme } from "@mui/material/styles";
import { Box, Typography } from "@mui/material";
import { useBackups } from "./hooks/useBackups";
import { useBackupTemplates } from "./hooks/useBackupTemplates";
import { filesize } from "filesize";
import { add, format } from "date-fns";

export default function FeatureGrid() {
    const { appAppearance } = useTheme();

    const itemStyle = {
        borderRadius: appAppearance.stats.radius,
        px: 2,
        py: 2,
        minHeight: 76,
        backgroundColor: appAppearance.stats.background,
        backgroundImage: "none",
        color: appAppearance.stats.color,
        border: "1px solid " + appAppearance.stats.border,
        boxShadow: appAppearance.stats.shadow,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
    };

    const {
        data: backups,
        isLoading: backupsIsLoading,
        mutate: mutateBackups,
    } = useBackups();

    const {
        templates,
        isLoading: templatesIsLoading,
        // isError,
        mutate: mutateTemplates,
    } = useBackupTemplates();

    const totalBackupSize =
        backups?.reduce((sum, backup) => sum + (backup.size || 0), 0) || 0;
    const totalCompressedSize =
        backups?.reduce(
            (sum, backup) => sum + (backup.compressionSize || backup.size || 0),
            0,
        ) || 0;

    const percentSaved =
        totalBackupSize && totalCompressedSize
            ? (
                  ((totalBackupSize - totalCompressedSize) / totalBackupSize) *
                  100
              ).toFixed(1)
            : "0";

    const averageBackupSize =
        backups && backups.length > 0 ? totalBackupSize / backups.length : 0;

    // Calculate actual values for the last 3 features
    const cloudRedundancyCount =
        backups?.filter((b) => b.redundantCopies && b.redundantCopies > 1)
            .length || 0;
    const compressionOptimizedCount =
        backups?.filter((b) => b.compressionSize && b.compressionSize < b.size)
            .length || 0;
    const encryptionProtectedCount =
        backups?.filter((b) => b.encrypted === true).length || 0;
    const nextBackup = format(add(new Date(), { days: 1 }), "yyyy-MM-dd");

    // Calculate the number of unique backup locations (folders)
    const schedules = backups
        ? backups.map((b) => b.schedule_frequency)?.length
        : 0;

    const stats = [
        { title: "Total Backups", value: backups?.length || 0 },
        { title: "Templates", value: templates?.length || 0 },
        { title: "Total Storage", value: `${filesize(totalBackupSize)}` },
        {
            title: "Saved Space",
            value: `${filesize(totalBackupSize - totalCompressedSize)} (${percentSaved}%)`,
        },
        {
            title: "Average Backup Size",
            value: `${filesize(averageBackupSize)}`,
        },
        { title: "Schedules", value: schedules },
        { title: "Cloud Redundancy", value: cloudRedundancyCount },
        { title: "Compression Optimized", value: compressionOptimizedCount },
        { title: "Encryption Protection", value: encryptionProtectedCount },
        { title: "Next Backup", value: nextBackup },
    ];

    return (
        <Box
            sx={{
                mb: 6,
                mt: 5,
                display: "grid",
                gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "repeat(2, minmax(0, 1fr))",
                    md: "repeat(3, minmax(0, 1fr))",
                    lg: "repeat(5, minmax(0, 1fr))",
                },
                columnGap: 2,
                rowGap: 3,
                width: "100%",
            }}
        >
            {stats.map((feature) => (
                <Box
                    key={feature.title}
                    sx={{ minWidth: 0, textAlign: "center" }}
                >
                    <Paper
                        elevation={0}
                        sx={itemStyle}
                    >
                        <Typography
                            sx={{
                                fontSize: { xs: 22, lg: 20 },
                                fontWeight: 700,
                                overflowWrap: "anywhere",
                            }}
                        >
                            {feature.value}
                        </Typography>
                    </Paper>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ pt: 2, px: 1 }}
                    >
                        {feature.title}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
}
