import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ChevronLeft, Loader2, Moon, Sun } from "lucide-react";
import type { AppDispatch, RootState } from "@/store";
import { useDispatch, useSelector } from "react-redux";
import { updateProfilePic } from "@/slices/authSlice";
import { setTheme } from "@/slices/themeSlice";
import type { Theme } from "@/lib/theme";
import UserAvatar from "@/components/home/UserAvatar";

const Profile = () => {
    const { user, updateProfilePicLoading } = useSelector((state: RootState) => state.auth);
    const { theme } = useSelector((state: RootState) => state.theme);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const handleThemeChange = (value: Theme) => {
        dispatch(setTheme(value));
    };

    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onloadend = () => {
            const base64 = reader.result as string;

            dispatch(updateProfilePic({ profilePic: base64 as string }));
        };

        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="h-14 bg-card border-b border-border px-4 sm:px-6 flex items-center gap-3 shrink-0">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="inline-flex items-center gap-1 h-8 rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground active:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 px-2"
                >
                    <ChevronLeft className="size-4" />
                    <span className="text-sm font-medium hidden sm:inline">
                        Back to conversations
                    </span>
                </button>

                <h1 className="font-display text-lg text-foreground">
                    Profile
                </h1>
            </header>

            {/* Content */}
            <main className="flex-1 flex justify-center px-4 py-10 sm:py-14">
                <div className="w-full max-w-md">
                    {/* Profile Image */}
                    <div className="flex flex-col items-center mb-10">
                        <div className="relative">
                            <UserAvatar
                                profilePic={user?.profilePic}
                                name={user?.username || ""}
                                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full ring-1 ring-border text-3xl"
                            />

                            {updateProfilePicLoading && (
                                <div className="absolute inset-0 rounded-full bg-foreground/40 flex items-center justify-center">
                                    <Loader2 className="animate-spin text-signal-foreground size-8" />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={updateProfilePicLoading}
                                aria-label="Change profile picture"
                                className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-signal text-signal-foreground flex items-center justify-center ring-2 ring-background transition-colors duration-150 hover:bg-signal-hover active:bg-signal/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 focus-visible:ring-offset-2 cursor-pointer disabled:opacity-50"
                            >
                                <Camera size={18} />
                            </button>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageChange}
                            />
                        </div>

                        <h2 className="font-display text-2xl text-foreground mt-6">
                            {user?.username || "Profile"}
                        </h2>

                        <p className="text-sm text-muted-foreground mt-1">
                            Click the camera to change your profile picture
                        </p>
                    </div>

                    {/* Account */}
                    <section className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                        <h3 className="font-display text-base text-foreground mb-5">
                            Account
                        </h3>

                        <div className="space-y-5">
                            <div>
                                <label htmlFor="profile-username" className="block text-sm font-medium text-foreground mb-2">
                                    Username
                                </label>

                                <input
                                    id="profile-username"
                                    type="text"
                                    value={user?.username || ""}
                                    readOnly
                                    className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground outline-none transition-colors duration-150 focus:border-signal focus:ring-2 focus:ring-signal/20 read-only:opacity-90"
                                />
                            </div>

                            <div>
                                <label htmlFor="profile-email" className="block text-sm font-medium text-foreground mb-2">
                                    Email
                                </label>

                                <input
                                    id="profile-email"
                                    type="email"
                                    value={user?.email || ""}
                                    readOnly
                                    className="w-full h-11 px-4 rounded-xl border border-input bg-background text-foreground outline-none transition-colors duration-150 focus:border-signal focus:ring-2 focus:ring-signal/20 read-only:opacity-90"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Appearance */}
                    <section className="mt-5 rounded-xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                        <h3 className="font-display text-base text-foreground mb-4">
                            Appearance
                        </h3>

                        <div
                            role="radiogroup"
                            aria-label="Theme"
                            className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-background p-1"
                        >
                            <button
                                type="button"
                                role="radio"
                                aria-checked={theme === "light"}
                                onClick={() => handleThemeChange("light")}
                                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                                    theme === "light"
                                        ? "bg-card text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <Sun className="size-4" />
                                Light
                            </button>

                            <button
                                type="button"
                                role="radio"
                                aria-checked={theme === "dark"}
                                onClick={() => handleThemeChange("dark")}
                                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 ${
                                    theme === "dark"
                                        ? "bg-card text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <Moon className="size-4" />
                                Dark
                            </button>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Profile;
