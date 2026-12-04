"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/app/components/dashboard/Sidebar";

function PasswordInput({
    value,
    onChange,
    placeholder,
    autoComplete,
    minLength,
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                type={visible ? "text" : "password"}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                minLength={minLength}
                required
                className="w-full rounded-xl border border-white/10 bg-[#080F1E] px-4 py-3 pr-12 text-sm text-white outline-none focus:border-blue-400"
            />

            <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
            >
                {visible ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.5 15.5 0 01-4 4.5" />
                        <path d="M6.6 6.6C4.1 8.2 3 12 3 12s4 7 9 7a9.7 9.7 0 004.1-.9" />
                    </svg>
                ) : (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                )}
            </button>
        </div>
    );
}

export default function SettingsPage() {
    const router = useRouter();
    const { user, loading, updateUser } = useAuth();

    const [profileName, setProfileName] = useState(null);
    const displayedProfileName = profileName ?? user?.name ?? "";

    const [profileSaving, setProfileSaving] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [loading, user, router]);

    const handleUpdateProfile = async (event) => {
        event.preventDefault();

        setProfileMessage("");
        setProfileError("");

        const trimmedName = displayedProfileName.trim();

        if (!trimmedName) {
            setProfileError("Name cannot be empty.");
            return;
        }

        if (trimmedName === user?.name) {
            setProfileMessage("Your profile is already up to date.");
            return;
        }

        try {
            setProfileSaving(true);

            const response = await api.patch("/auth/profile", {
                name: trimmedName,
            });

            if (response.data.success && response.data.user) {
                updateUser(response.data.user);
                setProfileName(response.data.user.name);
                setProfileMessage("Profile updated successfully.");
            }
        } catch (error) {
            console.error(
                "Profile update failed:",
                error.response?.data || error.message
            );

            setProfileError(
                error.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setProfileSaving(false);
        }
    };

    const handleChangePassword = async (event) => {
        event.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 6) {
            setPasswordError(
                "New password must contain at least 6 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError("Your new password must be different.");
            return;
        }

        try {
            setPasswordSaving(true);

            const response = await api.patch("/auth/change-password", {
                currentPassword,
                newPassword,
            });

            if (response.data.success) {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setPasswordMessage("Password changed successfully.");
            }
        } catch (error) {
            console.error(
                "Password change failed:",
                error.response?.data || error.message
            );

            setPasswordError(
                error.response?.data?.message ||
                "Unable to change your password."
            );
        } finally {
            setPasswordSaving(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080F1E] text-slate-300">
                Loading...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#080F1E] text-white">
            <div className="flex min-h-screen">
                <Sidebar />

                <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
                    <div className="mb-8">
                        <p className="text-sm text-blue-400">PREFERENCES</p>

                        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                            Settings
                        </h2>

                        <p className="mt-3 text-sm text-slate-400">
                            Manage your account and personalize your AIHub experience.
                        </p>
                    </div>

                    <section className="rounded-2xl border border-white/10 bg-[#0B1425] p-5 sm:p-7">
                        <div className="mb-6">
                            <h3 className="text-xl font-bold">
                                Account Settings
                            </h3>

                            <p className="mt-2 text-sm text-slate-400">
                                Manage your personal account information.
                            </p>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    value={displayedProfileName}
                                    onChange={(event) => {
                                        setProfileName(event.target.value);
                                        setProfileMessage("");
                                        setProfileError("");
                                    }}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-xl border border-white/10 bg-[#080F1E] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400"
                                    placeholder="Enter your name"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={user.email || ""}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#080F1E] px-4 py-3 text-sm text-slate-500"
                                />

                                <p className="mt-2 text-xs text-slate-500">
                                    Your registered email address cannot be changed here.
                                </p>
                            </div>

                            {profileError && (
                                <p role="alert" className="text-sm text-red-400">
                                    {profileError}
                                </p>
                            )}

                            {profileMessage && (
                                <p role="status" className="text-sm text-emerald-400">
                                    {profileMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={profileSaving}
                                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {profileSaving ? "Saving..." : "Save Profile"}
                            </button>
                        </form>
                    </section>

                    <section className="mt-6 rounded-2xl border border-white/10 bg-[#0B1425] p-5 sm:p-7">
                        <div className="mb-6">
                            <h3 className="text-xl font-bold">
                                Change Password
                            </h3>

                            <p className="mt-2 text-sm text-slate-400">
                                Choose a new password to protect your account.
                            </p>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Current Password
                                </label>

                                <PasswordInput
                                    value={currentPassword}
                                    onChange={(event) => setCurrentPassword(event.target.value)}
                                    placeholder="Enter current password"
                                    autoComplete="current-password"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    New Password
                                </label>

                                <PasswordInput
                                    value={newPassword}
                                    onChange={(event) => setNewPassword(event.target.value)}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    minLength={6}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Confirm New Password
                                </label>

                                <PasswordInput
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    minLength={6}
                                />
                            </div>

                            {passwordError && (
                                <p role="alert" className="text-sm text-red-400">
                                    {passwordError}
                                </p>
                            )}

                            {passwordMessage && (
                                <p role="status" className="text-sm text-emerald-400">
                                    {passwordMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={passwordSaving}
                                className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-5 py-3 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {passwordSaving ? "Updating..." : "Change Password"}
                            </button>
                        </form>
                    </section>

                    <section className="mt-6 rounded-2xl border border-white/10 bg-[#0B1425] p-5 sm:p-7">
                        <h3 className="text-xl font-bold">Personalization</h3>

                        <p className="mt-2 text-sm text-slate-400">
                            Personalization options for your AI assistants will be added here next.
                        </p>
                    </section>

                    <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
                        AIHub — Your intelligent workspace
                    </footer>
                </main>
            </div>
        </div>
    );
}