export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "chattline-theme";

export const readStoredTheme = (): Theme => {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "light" || stored === "dark") return stored;
    } catch {
        // localStorage unavailable — fall back to the light theme
    }
    return "light";
};
