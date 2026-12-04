"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/app/components/dashboard/Sidebar";

const assistants = [
    {
        id: "general",
        name: "General AI",
        description: "Get help with everyday questions, ideas, and tasks.",
        icon: "✦",
        color: "from-blue-500 to-cyan-500",
    },
    {
        id: "fitness",
        name: "Fitness Assistant",
        description: "Explore workouts, fitness routines, and healthy habits.",
        icon: "🏋️",
        color: "from-emerald-500 to-green-500",
    },
    {
        id: "education",
        name: "Education Assistant",
        description: "Understand concepts, learn subjects, and prepare for exams.",
        icon: "📚",
        color: "from-purple-500 to-violet-500",
    },
    {
        id: "coding",
        name: "Coding Assistant",
        description: "Learn programming and solve coding problems.",
        icon: "💻",
        color: "from-orange-500 to-amber-500",
    },
    {
        id: "business",
        name: "Business Assistant",
        description: "Explore business ideas, planning, and strategies.",
        icon: "📊",
        color: "from-pink-500 to-rose-500",
    },
];

export default function DashboardPage() {
    const router = useRouter();
    const { user, loading, logout } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#080F1E] text-slate-300">
                Loading dashboard...
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#080F1E] text-white">
            <div className="flex min-h-screen">

                <Sidebar />

                <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

                    {/* Mobile Header */}
                    <div className="mb-8 flex items-center justify-between md:hidden">
                        <h1 className="text-2xl font-bold tracking-tight">
                            AI<span className="text-blue-400">Hub</span>
                        </h1>

                        <button
                            onClick={() => {
                                logout();
                                router.push("/login");
                            }}
                            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                        >
                            Sign Out
                        </button>
                    </div>

                    {/* Overview */}
                    <section id="overview" className="mb-14">
                        <div>
                            <p className="mb-2 text-sm text-blue-400">
                                YOUR AI WORKSPACE
                            </p>

                            <h2 className="text-3xl font-bold sm:text-4xl">
                                Welcome back{user.name ? `, ${user.name}` : ""}!
                            </h2>

                            <p className="mt-3 text-sm text-slate-400 sm:text-base">
                                Choose an AI assistant and start your next conversation.
                            </p>
                        </div>

                        <div className="mt-8 rounded-2xl border border-blue-400/20 bg-gradient-to-r from-blue-600/20 to-purple-600/10 p-6 sm:p-8">
                            <p className="text-sm font-medium text-blue-300">
                                ONE PLATFORM. FIVE SPECIALIZED ASSISTANTS.
                            </p>

                            <h3 className="mt-3 text-2xl font-bold">
                                What would you like help with today?
                            </h3>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                                Whether you want to learn something new, improve your fitness,
                                write code, or explore business ideas, your AI assistants are
                                ready to help.
                            </p>
                        </div>
                    </section>

                    {/* AI Assistants */}
                    <section id="assistants">
                        <div className="mb-6">
                            <p className="text-sm text-blue-400">
                                YOUR AI TEAM
                            </p>

                            <h3 className="mt-2 text-2xl font-bold">
                                AI Assistants
                            </h3>

                            <p className="mt-2 text-sm text-slate-400">
                                Select an assistant to start a conversation.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {assistants.map((assistant) => (
                                <div
                                    key={assistant.id}
                                    className="group rounded-2xl border border-white/10 bg-[#0B1425] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-[#101D32]"
                                >
                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${assistant.color} text-2xl`}
                                    >
                                        {assistant.icon}
                                    </div>

                                    <h4 className="mt-5 text-lg font-semibold">
                                        {assistant.name}
                                    </h4>

                                    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
                                        {assistant.description}
                                    </p>

                                    <button
                                        onClick={() =>
                                            router.push(`/chat?bot=${assistant.id}`)
                                        }
                                        className="mt-5 w-full rounded-xl bg-blue-600/15 px-4 py-3 text-sm font-medium text-blue-400 transition hover:bg-blue-600 hover:text-white"
                                    >
                                        Start Chat →
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>

                    <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
                        AIHub — Your intelligent workspace
                    </footer>

                </main>
            </div>
        </div>
    );
}