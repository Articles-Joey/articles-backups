import { alpha, createTheme } from "@mui/material/styles";
import { normalizeTheme } from "./catalog";

export function createAppTheme(selection, darkMode) {
    const name = normalizeTheme(selection);
    const articles = name === "articles-media";
    const ios = name === "ios";
    const mode = darkMode ? "dark" : "light";
    const primary = articles
        ? darkMode
            ? "#f9edcd"
            : "#000000"
        : ios
          ? darkMode
              ? "#0a84ff"
              : "#007aff"
          : darkMode
            ? "#60cdff"
            : "#0067c0";
    const background = articles
        ? darkMode
            ? "#121212"
            : "#ffffff"
        : ios
          ? darkMode
              ? "#000000"
              : "#f2f2f7"
          : darkMode
            ? "#202020"
            : "#f3f3f3";
    const paper = articles
        ? darkMode
            ? "#1e1e1e"
            : "#f2f2f2"
        : ios
          ? darkMode
              ? "#1c1c1e"
              : "#ffffff"
          : darkMode
            ? "#2b2b2b"
            : "#ffffff";
    const text = darkMode ? "#ffffff" : ios ? "#1c1c1e" : "#1a1a1a";
    const secondaryText = darkMode ? "#b5b5bd" : "#61616b";
    const divider = darkMode
        ? ios
            ? "#38383a"
            : "#414141"
        : ios
          ? "#d1d1d6"
          : "#dedede";
    const font = ios
        ? '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif'
        : '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif';
    const surfaceShadow = darkMode
        ? "0 2px 8px rgba(0,0,0,0.16)"
        : "0 2px 8px rgba(0,0,0,0.05)";
    const surfaceRadius = ios ? "20px" : "8px";

    const appAppearance = {
        name,
        articles,
        bodyFont: articles ? "Arial, sans-serif" : font,
        navbar: {
            background: articles
                ? darkMode
                    ? "#000"
                    : "#333"
                : ios
                  ? darkMode
                      ? "rgba(28,28,30,0.94)"
                      : "rgba(249,249,251,0.94)"
                  : darkMode
                    ? "rgba(32,32,32,0.96)"
                    : "rgba(243,243,243,0.96)",
            text: articles ? "#fff" : text,
            link: articles ? "#ddd" : secondaryText,
            linkBackground: articles
                ? darkMode
                    ? "#191919"
                    : "#454545"
                : "transparent",
            linkHover: articles
                ? darkMode
                    ? "#272727"
                    : "#535353"
                : alpha(primary, darkMode ? 0.16 : 0.08),
            linkSelected: articles
                ? darkMode
                    ? "#333"
                    : "#606060"
                : ios
                  ? darkMode
                      ? "#48484a"
                      : "#fff"
                  : alpha(primary, darkMode ? 0.18 : 0.1),
            linkSelectedText: articles ? "#fff" : ios ? text : primary,
            radius: articles ? "9999px" : ios ? "9px" : "4px",
            groupBackground: ios
                ? darkMode
                    ? "#2c2c2e"
                    : "#e5e5ea"
                : "transparent",
            border: articles ? "transparent" : divider,
            selectedShadow: ios ? "0 1px 4px rgba(0,0,0,0.12)" : "none",
        },
        stats: {
            background: articles ? "#000" : paper,
            color: articles ? "#fff" : text,
            border: articles ? (darkMode ? "#242424" : "#000") : divider,
            radius: articles ? "9999px" : surfaceRadius,
            shadow: articles ? "none" : surfaceShadow,
        },
        status: {
            radius: articles ? 0 : surfaceRadius,
            shadow: articles
                ? darkMode
                    ? "0 2px 4px rgba(255,255,255,0.75)"
                    : "0 2px 4px rgba(0,0,0,0.1)"
                : surfaceShadow,
        },
        cloud: {
            background: articles ? "#222" : paper,
            color: articles ? "#fff" : text,
            secondary: articles ? "#aaa" : secondaryText,
        },
        toolbarBackground: articles ? "gray" : paper,
        backupBorder: articles ? "#000" : divider,
    };

    const articlesComponents = {
        MuiButton: {
            styleOverrides: {
                root: {
                    "&.Mui-disabled": {
                        backgroundColor: "rgb(58 58 58 / 42%)",
                        color: "#666666",
                    },
                },
            },
        },
    };

    const nativeComponents = {
        MuiPaper: {
            styleOverrides: {
                root: { backgroundImage: "none", borderRadius: surfaceRadius },
                outlined: { borderColor: divider },
                elevation1: { boxShadow: surfaceShadow },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: { border: "1px solid " + divider, boxShadow: "none" },
            },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: {
                    borderRadius: ios ? 12 : 4,
                    textTransform: "none",
                    fontWeight: 600,
                    minHeight: ios ? 44 : 34,
                    paddingInline: ios ? 18 : 14,
                    "&.Mui-focusVisible": {
                        outline: "2px solid " + primary,
                        outlineOffset: 3,
                    },
                },
                outlined: { borderColor: divider },
            },
        },
        MuiButtonBase: { defaultProps: { disableRipple: true } },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    borderRadius: ios ? "50%" : 4,
                    "&.Mui-focusVisible": {
                        outline: "2px solid " + primary,
                        outlineOffset: 2,
                    },
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: ios ? 12 : 4,
                    backgroundColor: ios
                        ? darkMode
                            ? "#2c2c2e"
                            : "#f2f2f7"
                        : paper,
                },
                notchedOutline: { borderColor: divider },
            },
        },
        MuiInputBase: { styleOverrides: { root: { fontSize: ios ? 16 : 14 } } },
        MuiInputLabel: {
            styleOverrides: { root: { fontSize: ios ? 15 : 14 } },
        },
        MuiSelect: { styleOverrides: { select: { minHeight: ios ? 24 : 20 } } },
        MuiTabs: {
            styleOverrides: {
                root: { minHeight: 44 },
                indicator: ios
                    ? { display: "none" }
                    : { backgroundColor: primary },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    margin: 2,
                    minHeight: 44,
                    borderRadius: ios ? 10 : 4,
                    textTransform: "none",
                    fontWeight: 500,
                    "&.Mui-selected": {
                        color: primary,
                        backgroundColor: alpha(primary, darkMode ? 0.14 : 0.08),
                    },
                    "&.Mui-focusVisible": {
                        outline: "2px solid " + primary,
                        outlineOffset: -2,
                    },
                },
            },
        },
        MuiSwitch: {
            styleOverrides: {
                root: {
                    width: ios ? 51 : 42,
                    height: ios ? 31 : 22,
                    padding: 0,
                    margin: 8,
                    overflow: "visible",
                },
                switchBase: {
                    padding: ios ? 2 : 4,
                    color: ios || darkMode ? "#fff" : "#555",
                    "&.Mui-checked": {
                        transform: "translateX(20px)",
                        color: !ios && darkMode ? "#00304a" : "#fff",
                        "& + .MuiSwitch-track": {
                            opacity: 1,
                            backgroundColor: ios
                                ? darkMode
                                    ? "#30d158"
                                    : "#34c759"
                                : primary,
                        },
                    },
                    "&.Mui-disabled": { opacity: 0.4 },
                    "&.Mui-focusVisible .MuiSwitch-thumb": {
                        outline: "2px solid " + primary,
                        outlineOffset: 3,
                    },
                },
                thumb: {
                    width: ios ? 27 : 14,
                    height: ios ? 27 : 14,
                    boxShadow: ios ? "0 1px 3px rgba(0,0,0,0.2)" : "none",
                },
                track: {
                    borderRadius: 999,
                    opacity: 1,
                    backgroundColor: darkMode ? "#48484a" : "#d1d1d6",
                },
            },
        },
        MuiChip: { styleOverrides: { root: { borderRadius: ios ? 999 : 5 } } },
        MuiDialog: {
            styleOverrides: {
                paper: { borderRadius: ios ? 24 : 8, backgroundImage: "none" },
            },
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    fontSize: ios ? 18 : 20,
                    textAlign: ios ? "center" : "left",
                },
            },
        },
        MuiDialogActions: {
            styleOverrides: { root: { padding: ios ? 16 : 24, gap: 8 } },
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    borderRadius: ios ? 14 : 8,
                    border: "1px solid " + divider,
                    backgroundImage: "none",
                },
            },
        },
        MuiPopover: {
            styleOverrides: {
                paper: { borderRadius: ios ? 20 : 8, backgroundImage: "none" },
            },
        },
        MuiAlert: { styleOverrides: { root: { borderRadius: ios ? 12 : 4 } } },
        MuiTooltip: {
            styleOverrides: { tooltip: { borderRadius: ios ? 8 : 4 } },
        },
        MuiTableCell: {
            styleOverrides: {
                root: { borderBottomColor: divider },
                head: { fontWeight: 600, color: secondaryText },
            },
        },
    };

    return createTheme({
        appAppearance,
        palette: {
            mode,
            primary: {
                main: primary,
                ...(!articles
                    ? { contrastText: !ios && darkMode ? "#00304a" : "#fff" }
                    : {}),
            },
            background: { default: background, paper },
            color: articles ? (darkMode ? "#fff" : "#000") : text,
            ...(!articles
                ? {
                      text: { primary: text, secondary: secondaryText },
                      divider,
                      success: {
                          main: ios
                              ? darkMode
                                  ? "#30d158"
                                  : "#248a3d"
                              : darkMode
                                ? "#6ccb5f"
                                : "#107c10",
                      },
                      error: {
                          main: ios
                              ? darkMode
                                  ? "#ff453a"
                                  : "#d70015"
                              : darkMode
                                ? "#ff99a4"
                                : "#c42b1c",
                      },
                  }
                : {}),
        },
        ...(!articles
            ? {
                  shape: { borderRadius: ios ? 12 : 4 },
                  typography: {
                      fontFamily: font,
                      fontSize: 14,
                      h1: {
                          fontWeight: 600,
                          letterSpacing: ios ? "-0.025em" : "-0.01em",
                      },
                      h2: {
                          fontWeight: 600,
                          letterSpacing: ios ? "-0.02em" : "-0.01em",
                      },
                      h4: {
                          fontWeight: ios ? 700 : 600,
                          letterSpacing: ios ? "-0.025em" : "-0.01em",
                      },
                      h6: {
                          fontWeight: 600,
                          letterSpacing: ios ? "-0.015em" : "normal",
                      },
                      button: { textTransform: "none", fontWeight: 600 },
                  },
              }
            : {}),
        components: {
            ...(articles ? articlesComponents : nativeComponents),
            MuiCssBaseline: {
                styleOverrides: (theme) => ({
                    html: {
                        "--app-navbar-height": "50px",
                        "--app-content-height":
                            "calc(100dvh - var(--app-navbar-height))",
                        scrollPaddingTop:
                            "calc(var(--app-navbar-height) + 16px)",
                        backgroundColor: theme.palette.background.default,
                        colorScheme: theme.palette.mode,
                    },
                    body: {
                        margin: 0,
                        padding: 0,
                        maxWidth: "100%",
                        backgroundColor: theme.palette.background.default,
                        color: theme.palette.color,
                        fontFamily: theme.appAppearance.bodyFont,
                        fontSize: "1rem",
                        fontWeight: 400,
                        lineHeight: "normal",
                        letterSpacing: "normal",
                    },
                    "h1, h2, h3, h4, h5, h6": { marginTop: 0 },
                    a: { color: "inherit" },
                    "button, input": { font: "inherit" },
                }),
            },
        },
    });
}
