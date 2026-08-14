import { humanizeAuthError, register } from "@/slices/authSlice";
import type { AppDispatch, RootState } from "@/store";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

const Register = () => {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });
    const [error, setError] = useState("");
    const dispatch = useDispatch<AppDispatch>();
    const { authButtonLoading } = useSelector(
        (state: RootState) => state.auth
    );
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!formData.username.trim()) {
            setError("Please choose a username.");
            return;
        }

        if (!formData.email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!formData.password) {
            setError("Please choose a password.");
            return;
        }

        try {
            await dispatch(register(formData)).unwrap();
            navigate("/");
        } catch (err) {
            setError(
                humanizeAuthError(
                    err as string | undefined,
                    "We couldn't create your account. Please try again."
                )
            );
        }
    };

    const inputClasses =
        "h-12 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground/60 focus:border-signal focus:ring-2 focus:ring-signal/20";

    return (
        <div className="flex min-h-svh bg-background">
            <aside className="hidden w-[44%] max-w-md flex-col justify-between bg-rail p-10 lg:flex xl:max-w-lg">
                <div className="flex items-center gap-2.5">
                    <img src="/chat_logo2_removedbg.png" alt="CHATTLINE logo" className="brand-logo h-9 w-9 shrink-0 object-contain" />
                    <span className="font-display text-xl font-semibold tracking-tight text-rail-foreground">
                        CHATTLINE
                    </span>
                </div>

                <div>
                    <h2 className="font-display text-3xl font-semibold leading-snug text-rail-foreground xl:text-4xl">
                        Your conversations, all in one place.
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-rail-muted xl:text-base">
                        CHATTLINE keeps your conversations together — fast, simple, and free of noise.
                    </p>
                </div>

                <p className="text-xs text-rail-muted/70">© 2026 CHATTLINE</p>
            </aside>

            <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
                <div className="w-full max-w-sm">
                    <div className="mb-8 flex justify-center lg:hidden">
                        <div className="flex items-center gap-2">
                            <img src="/chat_logo2_removedbg.png" alt="CHATTLINE logo" className="brand-logo h-8 w-8 shrink-0 object-contain" />
                            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
                                CHATTLINE
                            </span>
                        </div>
                    </div>

                    <div className="text-center lg:text-left">
                        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
                            Create your account
                        </h1>
                        <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                            Join CHATTLINE and start a conversation today.
                        </p>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mt-6 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-destructive"
                        >
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-8 space-y-5"
                    >
                        <div>
                            <label
                                htmlFor="username"
                                className="mb-1.5 block text-sm font-medium text-foreground"
                            >
                                Username
                            </label>

                            <input
                                id="username"
                                name="username"
                                type="text"
                                autoComplete="username"
                                placeholder="Jane Doe"
                                value={formData.username}
                                onChange={(e) =>
                                    setFormData({ ...formData, username: e.target.value })
                                }
                                className={inputClasses}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-1.5 block text-sm font-medium text-foreground"
                            >
                                Email
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="jane@example.com"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                className={inputClasses}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-sm font-medium text-foreground"
                            >
                                Password
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                                className={inputClasses}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={authButtonLoading}
                            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-signal text-sm font-semibold text-signal-foreground transition-colors duration-150 hover:bg-signal-hover active:bg-signal/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {authButtonLoading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Creating account…
                                </>
                            ) : (
                                "Create account"
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-muted-foreground lg:text-left">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-link hover:text-link-hover hover:underline"
                        >
                            Log in
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Register;
