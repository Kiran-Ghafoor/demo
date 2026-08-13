import axiosInstance from '@/lib/axios';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'

const AUTH_ERROR_HINTS: Array<[RegExp, string]> = [
    [/invalid|incorrect/i, "That email or password didn't match our records. Check them and try again."],
    [/user not found/i, "No account is linked to that email."],
    [/already.*register|register.*already|email.*exist/i, "That email is already registered. Try logging in instead."],
    [/username.*taken|taken.*username/i, "That username is already taken."],
    [/password.*required|required.*password/i, "Please enter your password."],
    [/email.*required|required.*email/i, "Please enter your email address."],
    [/network error|failed to fetch/i, "We couldn't reach the server. Check your connection and try again."],
];

export const humanizeAuthError = (
    message?: string,
    fallback = "Something went wrong. Please try again."
): string => {
    if (!message) return fallback;
    for (const [pattern, replacement] of AUTH_ERROR_HINTS) {
        if (pattern.test(message)) return replacement;
    }
    return message;
};

export interface User {
    _id: string;
    username: string;
    email: string;
    profilePic: string;
}

export const register = createAsyncThunk(
    "auth/register",
    async (
        formData: {
            username: string;
            email: string;
            password: string;
        },
        { rejectWithValue }
    ) => {
        try {
            const response = await axiosInstance.post(
                "/api/v1/auth/register",
                formData
            );

            toast.success("Successfully registered");

            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data?.message);
        }
    }
)

export const login = createAsyncThunk(
    "auth/login",
    async (
        formData: {
            email: string;
            password: string;
        },
        { rejectWithValue }
    ) => {
        try {
            const response = await axiosInstance.post(
                "/api/v1/auth/login",
                formData
            );
            return response.data;
        }
        catch (error: any) {
            return rejectWithValue(error?.response?.data?.message);
        }
    }
)

export const updateProfilePic = createAsyncThunk(
    "auth/profile-pic",
    async (
        { profilePic }: { profilePic: string },
        { rejectWithValue }
    ) => {
        try {
            const response = await axiosInstance.put(
                "/api/v1/auth/update-profile",
                { profilePic }
            );
            return response.data;
        }
        catch (error: any) {
            toast.error(humanizeAuthError(error?.response?.data?.message, "We couldn't update your profile picture. Please try again."));
            return rejectWithValue(error?.response?.data?.message);
        }
    }
)

export const verifyToken = createAsyncThunk(
    "auth/verifyToken",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get("/api/v1/auth/verify");
            return response.data;
        }
        catch (error: any) {
            toast.error(humanizeAuthError(error?.response?.data?.message, "We couldn't verify your session. Please sign in again."));
            return rejectWithValue(error?.response?.data?.message);
        }
    }
)

export const logout = createAsyncThunk(
    "auth/logout",
    async (_, { rejectWithValue }) => {
        try {
            await axiosInstance.get("/api/v1/auth/logout");
            toast.success("Successfully logged out");
        }
        catch (error: any) {
            toast.error(humanizeAuthError(error?.response?.data?.message, "We couldn't sign you out. Please try again."));
            return rejectWithValue(error?.response?.data?.message);
        }
    }
)

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isAuthenticating: boolean;
    authButtonLoading: boolean;
    updateProfilePicLoading: boolean;
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isAuthenticating: true,
    authButtonLoading: false,
    updateProfilePicLoading: false,
}

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {

    },
    extraReducers: (builder) => {
        builder.addCase(register.pending, (state) => {
            state.authButtonLoading = true;
        });
        builder.addCase(register.fulfilled, (state, action) => {
            state.authButtonLoading = false;
            state.user = action.payload;
        });
        builder.addCase(register.rejected, (state) => {
            state.authButtonLoading = false;
        });

        builder.addCase(login.pending, (state) => {
            state.authButtonLoading = true;
        });
        builder.addCase(login.fulfilled, (state, action) => {
            state.authButtonLoading = false;
            state.user = action.payload;
            state.isAuthenticated = true;
        });
        builder.addCase(login.rejected, (state) => {
            state.authButtonLoading = false;
        });

        builder.addCase(verifyToken.pending, (state) => {
            state.isAuthenticating = true;
        });
        builder.addCase(verifyToken.fulfilled, (state, action) => {
            state.isAuthenticating = false;
            state.user = action.payload;
            state.isAuthenticated = true;
        });
        builder.addCase(verifyToken.rejected, (state) => {
            state.isAuthenticating = false;
            state.user = null;
            state.isAuthenticated = false;
        });

        builder.addCase(updateProfilePic.pending, (state) => {
            state.updateProfilePicLoading = true;
        });
        builder.addCase(updateProfilePic.fulfilled, (state, action) => {
            state.updateProfilePicLoading = false;
            state.user = action.payload;
        });
        builder.addCase(updateProfilePic.rejected, (state) => {
            state.updateProfilePicLoading = false;
        });

        builder.addCase(logout.fulfilled, (state) => {
            state.user = null;
            state.isAuthenticated = false;
        });
    }
})

export const { } = authSlice.actions

export default authSlice.reducer