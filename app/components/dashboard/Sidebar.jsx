"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();

    const activeSection =
        typeof window !== "undefined" &&
            window.location.hash === "#assistants"
            ? "assistants"
            : "overview";

    const handleDashboardNavigation = (section) => {
        if (pathname === "/dashboard") {
            document.getElementById(section)?.scrollIntoView({
                behavior: "smooth",
            });

            window.history.replaceState(null, "", `/dashboard#${section}`);
        } else {
            router.push(`/dashboard#${section}`);
        }
    };

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    const navItems = [
        { label: "Overview", icon: "⌂", type: "section", value: "overview" },
        { label: "AI Assistants", icon: "✧", type: "section", value: "assistants" },
        { label: "Recent Chats", icon: "◷", type: "page", href: "/dashboard/recent-chats" },
        { label: "Settings", icon: "⚙", type: "page", href: "/dashboard/settings" },
    ];

    const isActive = (item) => {
        if (item.type === "section") {
            return pathname === "/dashboard" && activeSection === item.value;
        }

        return pathname === item.href;
    };

    return (
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0B1425] p-6 md:flex md:flex-col">
            <div>
                <h1 className="text-2xl font-bold text-white">AIHub</h1>
                <p className="mt-1 text-sm text-slate-400">
                    Your intelligent workspace
                </p>
            </div>

            <div className="mt-10">
                <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Workspace
                </p>

                <nav className="space-y-2">
                    {navItems.map((item) => {
                        const active = isActive(item);

                        const className = `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${active
                                ? "bg-blue-500/15 text-blue-400"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }`;

                        if (item.type === "section") {
                            return (
                                <button
                                    key={item.label}
                                    onClick={() =>
                                        handleDashboardNavigation(item.value)
                                    }
                                    className={className}
                                >
                                    <span>{item.icon}</span>
                                    {item.label}
                                </button>
                            );
                        }

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={className}
                            >
                                <span>{item.icon}</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto border-t border-white/10 pt-6">
                <p className="truncate text-sm font-semibold text-white">
                    {user?.name || "Welcome"}
                </p>

                <p className="mt-1 truncate text-xs text-slate-400">
                    {user?.email || "Your account"}
                </p>

                <button
                    onClick={handleLogout}
                    className="mt-5 w-full rounded-xl px-4 py-3 text-left text-sm text-red-400 transition hover:bg-red-500/10"
                >
                    ↪ Sign Out
                </button>
            </div>
        </aside>
    );
}