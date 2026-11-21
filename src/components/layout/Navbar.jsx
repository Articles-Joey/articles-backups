import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
    Box,
    Divider,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    Menu,
    MenuItem,
} from "@mui/material";
import BedtimeIcon from "@mui/icons-material/Bedtime";
import SunnyIcon from "@mui/icons-material/Sunny";
import ComputerIcon from "@mui/icons-material/Computer";
import CheckIcon from "@mui/icons-material/Check";
import articlesLogo from "../../logo-small.png";
import { useSiteStore } from "../stores/useSiteStore";
import { APP_THEMES, normalizeTheme } from "@/themes/catalog";

const links = [
    { name: "Status", url: "/" },
    { name: "Schedule", url: "/schedule" },
    { name: "Backups", url: "/backups" },
    { name: "Docs", url: "/docs" },
    { name: "Settings", url: "/settings" },
];

export default function Navbar() {
    const [quickMenuAnchor, setQuickMenuAnchor] = useState(null);
    const quickMenuOpen = Boolean(quickMenuAnchor);
    const setTheme = useSiteStore((state) => state.setTheme);
    const colorMode = useSiteStore(
        (state) => state.colorMode ?? (state.darkMode ? "dark" : "light"),
    );
    const setColorMode = useSiteStore((state) => state.setColorMode);
    const closeQuickMenu = () => setQuickMenuAnchor(null);
    const removeBranding = useSiteStore(
        (state) => state.removeBranding ?? false,
    );
    const selectedTheme = normalizeTheme(useSiteStore((state) => state.theme));
    const { pathname } = useLocation();
    const logo =
        selectedTheme === "windows"
            ? new URL("./img/windows-11-logo.webp", document.baseURI).href
            : selectedTheme === "ios"
              ? new URL("./img/apple-logo.png", document.baseURI).href
              : articlesLogo;
    const logoAlt =
        selectedTheme === "windows"
            ? "Windows logo"
            : selectedTheme === "ios"
              ? "Apple logo"
              : "Articles Media logo";

    return (
        <>
            <Box
                component="nav"
                aria-label="Main navigation"
                sx={(theme) => ({
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    boxSizing: "border-box",
                    height: "var(--app-navbar-height)",
                    minHeight: "var(--app-navbar-height)",
                    maxHeight: "var(--app-navbar-height)",
                    flex: "0 0 var(--app-navbar-height)",
                    px: 1.5,
                    bgcolor: theme.appAppearance.navbar.background,
                    color: theme.appAppearance.navbar.text,
                    display: "flex",
                    flexWrap: "nowrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    overflow: "hidden",
                    WebkitAppRegion: "drag",
                    zIndex: theme.zIndex.appBar,
                    ...(!theme.appAppearance.articles && {
                        borderBottom: "1px solid",
                        borderColor: theme.appAppearance.navbar.border,
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                    }),
                    "@media (max-width: 480px)": { px: 1, gap: "6px" },
                })}
            >
                <Box
                    component={Link}
                    to="/"
                    aria-label="Articles Backups home"
                    sx={(theme) => ({
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flex: "0 0 auto",
                        maxHeight: "100%",
                        color: theme.appAppearance.navbar.text,
                        fontSize: theme.appAppearance.articles ? 18 : 16,
                        fontWeight: theme.appAppearance.articles
                            ? "inherit"
                            : 600,
                        whiteSpace: "nowrap",
                        textDecoration: "none",
                        WebkitAppRegion: "no-drag",
                        "&:focus-visible": {
                            outline: "2px solid",
                            outlineColor: theme.appAppearance.navbar.text,
                            outlineOffset: 2,
                        },
                    })}
                >
                    <Box
                        component="img"
                        src={logo}
                        alt={logoAlt}
                        draggable={false}
                        aria-haspopup="menu"
                        aria-expanded={quickMenuOpen}
                        aria-controls={
                            quickMenuOpen ? "navbar-appearance-menu" : undefined
                        }
                        onContextMenu={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            setQuickMenuAnchor(event.currentTarget);
                        }}
                        sx={(theme) => ({
                            display: "block",
                            width: theme.appAppearance.articles ? 40 : 32,
                            height: theme.appAppearance.articles ? 40 : 32,
                            maxHeight: 40,
                            objectFit: "contain",
                            flexShrink: 0,
                            ...(theme.appAppearance.name === "ios" && {
                                filter:
                                    theme.palette.mode === "dark"
                                        ? "invert(1)"
                                        : "none",
                                mixBlendMode:
                                    theme.palette.mode === "dark"
                                        ? "screen"
                                        : "multiply",
                            }),
                        })}
                    />
                    <Box
                        component="span"
                        sx={{
                            display: "inline-flex",
                            alignItems: "baseline",
                            gap: 0.75,
                            lineHeight: 1,
                            whiteSpace: "nowrap",
                        }}
                    >
                        <Box
                            component="span"
                            sx={{ fontWeight: 600 }}
                        >
                            Backups
                        </Box>
                        {!removeBranding && (
                            <Box
                                component="span"
                                sx={{
                                    display: { xs: "none", sm: "inline" },
                                    fontFamily:
                                        '"Caveat", "Segoe Print", cursive',
                                    fontSize: 17,
                                    fontWeight: 500,
                                    lineHeight: 1,
                                    opacity: 0.85,
                                }}
                            >
                                By Articles Media
                            </Box>
                        )}
                    </Box>
                </Box>

                <Box
                    sx={(theme) => ({
                        display: "flex",
                        flexWrap: "nowrap",
                        alignItems: "center",
                        gap: theme.appAppearance.name === "ios" ? "2px" : 1,
                        minWidth: 0,
                        maxHeight: 44,
                        flex: "0 1 auto",
                        overflowX: "auto",
                        overflowY: "hidden",
                        scrollbarWidth: "none",
                        WebkitAppRegion: "no-drag",
                        "&::-webkit-scrollbar": { display: "none" },
                        ...(theme.appAppearance.name === "ios" && {
                            p: "4px",
                            borderRadius: "13px",
                            bgcolor: theme.appAppearance.navbar.groupBackground,
                        }),
                    })}
                >
                    {links.map((link) => (
                        <Box
                            component={Link}
                            key={link.name}
                            to={link.url}
                            aria-current={
                                pathname === link.url ? "page" : undefined
                            }
                            sx={(theme) => ({
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                position: "relative",
                                flex: "0 0 auto",
                                boxSizing: "border-box",
                                height: 34,
                                minHeight: 34,
                                maxHeight: 34,
                                py: "7px",
                                px: "15px",
                                borderRadius: theme.appAppearance.navbar.radius,
                                bgcolor:
                                    theme.appAppearance.navbar.linkBackground,
                                color: theme.appAppearance.navbar.link,
                                fontSize: 14,
                                fontWeight:
                                    theme.appAppearance.name === "ios"
                                        ? 500
                                        : "inherit",
                                lineHeight: 1.4,
                                whiteSpace: "nowrap",
                                textDecoration: "none",
                                transition:
                                    "background-color 160ms ease, color 160ms ease",
                                "&:hover": {
                                    bgcolor:
                                        theme.appAppearance.navbar.linkHover,
                                    color: theme.appAppearance.navbar.text,
                                },
                                '&[aria-current="page"]': {
                                    bgcolor:
                                        theme.appAppearance.navbar.linkSelected,
                                    color: theme.appAppearance.navbar
                                        .linkSelectedText,
                                    ...(theme.appAppearance.name === "ios" && {
                                        boxShadow:
                                            theme.appAppearance.navbar
                                                .selectedShadow,
                                    }),
                                    ...(theme.appAppearance.name ===
                                        "windows" && {
                                        "&::after": {
                                            content: '""',
                                            position: "absolute",
                                            bottom: 2,
                                            left: "30%",
                                            right: "30%",
                                            height: 3,
                                            borderRadius: "3px",
                                            bgcolor: "primary.main",
                                        },
                                    }),
                                },
                                "&:focus-visible": {
                                    outline: "2px solid",
                                    outlineColor:
                                        theme.appAppearance.navbar.text,
                                    outlineOffset: -2,
                                },
                                "@media (max-width: 480px)": { px: "12px" },
                                "@media (prefers-reduced-motion: reduce)": {
                                    transition: "none",
                                },
                            })}
                        >
                            {link.name}
                        </Box>
                    ))}
                </Box>
            </Box>
            <Menu
                id="navbar-appearance-menu"
                anchorEl={quickMenuAnchor}
                open={quickMenuOpen}
                onClose={closeQuickMenu}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{
                    paper: {
                        sx: { minWidth: 240, maxWidth: "calc(100vw - 32px)" },
                    },
                    list: { "aria-label": "Quick appearance settings" },
                }}
                onContextMenu={(event) => event.preventDefault()}
            >
                <ListSubheader
                    disableSticky
                    sx={{
                        bgcolor: "background.paper",
                        color: "text.secondary",
                        lineHeight: "32px",
                        fontSize: 12,
                    }}
                >
                    Theme
                </ListSubheader>
                {APP_THEMES.map((theme) => (
                    <MenuItem
                        key={theme.value}
                        selected={selectedTheme === theme.value}
                        role="menuitemradio"
                        aria-checked={selectedTheme === theme.value}
                        onClick={() => {
                            setTheme(theme.value);
                            closeQuickMenu();
                        }}
                        sx={{ gap: 2 }}
                    >
                        <ListItemText>{theme.label}</ListItemText>
                        {selectedTheme === theme.value && (
                            <CheckIcon
                                fontSize="small"
                                sx={{ color: "primary.main" }}
                            />
                        )}
                    </MenuItem>
                ))}
                <Divider sx={{ my: 1 }} />
                <ListSubheader
                    disableSticky
                    sx={{
                        bgcolor: "background.paper",
                        color: "text.secondary",
                        lineHeight: "32px",
                        fontSize: 12,
                    }}
                >
                    Appearance
                </ListSubheader>
                {[
                    {
                        value: "system",
                        label: "System",
                        icon: <ComputerIcon fontSize="small" />,
                    },
                    {
                        value: "light",
                        label: "Light",
                        icon: <SunnyIcon fontSize="small" />,
                    },
                    {
                        value: "dark",
                        label: "Dark",
                        icon: <BedtimeIcon fontSize="small" />,
                    },
                ].map((mode) => (
                    <MenuItem
                        key={mode.value}
                        selected={colorMode === mode.value}
                        role="menuitemradio"
                        aria-checked={colorMode === mode.value}
                        onClick={() => {
                            setColorMode(mode.value);
                            closeQuickMenu();
                        }}
                        sx={{ gap: 1 }}
                    >
                        <ListItemIcon>{mode.icon}</ListItemIcon>
                        <ListItemText>{mode.label}</ListItemText>
                        {colorMode === mode.value && (
                            <CheckIcon
                                fontSize="small"
                                sx={{ color: "primary.main" }}
                            />
                        )}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
