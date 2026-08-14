import { login as signin } from '@/slices/authSlice';
import { showErrorToast } from '@/components/ui/error-toast';
import type { AppDispatch, RootState } from '@/store';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { authButtonLoading } = useSelector(
        (state: RootState) => state.auth
    );
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!formData.email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!formData.password) {
            setError("Please enter your password.");
            return;
        }

        try {
            await dispatch(signin(formData)).unwrap();
        } catch {
            showErrorToast(
                "Couldn't sign you in",
                "The email or password doesn't match. Please try again."
            );
        }
    };

    const inputClasses =
        "h-12 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground/60 focus:border-signal focus:ring-2 focus:ring-signal/20";

    return (
        <div className="flex min-h-svh bg-background">
            <aside className="hidden w-[44%] max-w-md flex-col justify-between bg-[#042E59] p-10 lg:flex xl:max-w-lg">
                <div className="flex items-center gap-2.5">
                    <img src="/chat_logo2_removedbg.png" alt="CHATTLINE logo" className="h-9 w-9 shrink-0 object-contain brightness-0 invert" />
                    <span className="font-display text-xl font-semibold tracking-tight text-white">
                        CHATTLINE
                    </span>
                </div>

                <div>
                    <h2 className="font-display text-3xl font-semibold leading-snug text-white xl:text-4xl">
                        Stay connected. Stay close.
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-white/80 xl:text-base">
                        Keep your conversations together — simple, clear, and close to the people who matter.
                    </p>
                </div>

                <p className="text-xs text-white/60">© 2026 CHATTLINE</p>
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
                            Welcome back
                        </h1>
                        <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
                            Sign in to continue to your conversations.
                        </p>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mt-6 flex items-start gap-2.5 rounded-xl border border-toast-error-border bg-toast-error-bg px-4 py-3 text-sm leading-relaxed text-toast-error-text"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0 text-toast-error" />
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
                                placeholder="you@example.com"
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
                                autoComplete="current-password"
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
                                    Signing in…
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-muted-foreground lg:text-left">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-link hover:text-link-hover hover:underline"
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Login;
