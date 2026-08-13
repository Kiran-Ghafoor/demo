import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
    readStoredTheme,
    THEME_STORAGE_KEY,
    type Theme,
} from "@/lib/theme";

interface ThemeState {
    theme: Theme;
}

const initialState: ThemeState = {
    theme: readStoredTheme(),
};

export const themeSlice = createSlice({
    name: "theme",
    initialState,
    reducers: {
        setTheme: (state, action: PayloadAction<Theme>) => {
            state.theme = action.payload;

            try {
                localStorage.setItem(THEME_STORAGE_KEY, action.payload);
            } catch {
                // Persistence is best-effort; the in-memory theme still applies
            }
        },
    },
});

export const { setTheme } = themeSlice.actions;

export default themeSlice.reducer;
