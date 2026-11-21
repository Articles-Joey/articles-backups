export const APP_THEMES = [
    {
        value: "articles-media",
        label: "Articles Media",
        description:
            "The original Articles Media appearance, with black pills and a warm accent in dark mode.",
    },
    {
        value: "windows",
        label: "Windows",
        description:
            "Segoe UI typography, blue accents, subtle borders, and compact controls inspired by Windows.",
    },
    {
        value: "ios",
        label: "iOS",
        description:
            "System typography, grouped surfaces, rounded controls, and blue accents inspired by iOS.",
    },
];

export function normalizeTheme(value) {
    return APP_THEMES.some((theme) => theme.value === value)
        ? value
        : "articles-media";
}
