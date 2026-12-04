"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/app/components/dashboard/Sidebar";

const assistants = [
    {
        id: "general",
        name: "General AI",
        icon: "✦",
        color: "from-blue-500 to-cyan-500",
    },
    {
        id: "fitness",
        name: "Fitness Assistant",
        icon: "🏋️",
        color: "from-emerald-500 to-green-500",
    },
    {
        id: "education",
        name: "Education Assistant",
        icon: "📚",
        color: "from-purple-500 to-violet-500",
    },
    {
        id: "coding",
        name: "Coding Assistant",
        icon: "💻",
        color: "from-orange-500 to-amber-500",
    },
    {
        id: "business",
        name: "Business Assistant",
        icon: "📊",
        color: "from-pink-500 to-rose-500",
    },
];

const getAssistant = (botType) =>
    assistants.find((assistant) => assistant.id === botType) || assistants[0];

const formatDate = (date) => {
    if (!date) return "";

    const conversationDate = new Date(date);

    if (Number.isNaN(conversationDate.getTime())) return "";

    return new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(conversationDate);
};

export default function RecentChatsPage() {
    const router = useRouter();
    const { user, loading } = useAuth();

    const [conversations, setConversations] = useState([]);
    const [chatsLoading, setChatsLoading] = useState(true);
    const [chatsError, setChatsError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [loading, user, router]);

    useEffect(() => {
        if (loading || !user) return;

        let cancelled = false;

        const fetchConversations = async () => {
            try {
                setChatsLoading(true);
                setChatsError("");

                const response = await api.get("/chat/conversations");

                if (!cancelled) {
                    setConversations(response.data.conversations || []);
                }
            } catch (error) {
                console.error(
                    "Failed to fetch conversations:",
                    error.response?.data || error.message
                );

                if (!cancelled) {
                    setChatsError(
                        error.response?.data?.message ||
                        "Unable to load your conversations."
                    );
                }
            } finally {
                if (!cancelled) {
                    setChatsLoading(false);
                }
            }
        };

        fetchConversations();

        return () => {
            cancelled = true;
        };
    }, [loading, user, refreshKey]);

    const handleRenameConversation = async (conversation) => {
        const newTitle = window.prompt(
            "Enter a new conversation title:",
            conversation.title || "New Conversation"
        );

        if (newTitle === null) return;

        const trimmedTitle = newTitle.trim();

        if (!trimmedTitle) {
            window.alert("Conversation title cannot be empty.");
            return;
        }

        if (trimmedTitle === conversation.title) return;

        try {
            await api.patch(
                `/chat/conversations/${conversation._id}/title`,
                { title: trimmedTitle }
            );

            setConversations((previous) =>
                previous.map((item) =>
                    item._id === conversation._id
                        ? { ...item, title: trimmedTitle }
                        : item
                )
            );

            window.alert("Conversation renamed successfully.");
        } catch (error) {
            console.error("Rename failed:", error);

            window.alert(
                error.response?.data?.message ||
                "Unable to rename this conversation."
            );
        }
    };

    const handleDeleteConversation = async (conversation) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${conversation.title || "New Conversation"}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await api.delete(
                `/chat/conversations/${conversation._id}`
            );

            setConversations((previous) =>
                previous.filter((item) => item._id !== conversation._id)
            );

            window.alert("Conversation deleted successfully.");
        } catch (error) {
            console.error("Delete failed:", error);

            window.alert(
                error.response?.data?.message ||
                "Unable to delete this conversation."
            );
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
                        <p className="text-sm text-blue-400">
                            YOUR CONVERSATIONS
                        </p>

                        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                            Recent Chats
                        </h2>

                        <p className="mt-3 text-sm text-slate-400">
                            View and manage all your saved AI conversations.
                        </p>
                    </div>

                    <section className="rounded-2xl border border-white/10 bg-[#0B1425] p-5 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-xl font-bold">
                                    Conversation History
                                </h3>

                                <p className="mt-2 text-sm text-slate-400">
                                    Your saved conversations across all five assistants.
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setRefreshKey((previous) => previous + 1)
                                }
                                disabled={chatsLoading}
                                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                            >
                                {chatsLoading ? "Loading..." : "↻ Refresh"}
                            </button>
                        </div>

                        {chatsLoading ? (
                            <div className="py-12 text-center text-sm text-slate-400">
                                Loading your conversations...
                            </div>
                        ) : chatsError ? (
                            <div className="py-10 text-center">
                                <p className="text-sm text-red-400">
                                    {chatsError}
                                </p>

                                <button
                                    onClick={() =>
                                        setRefreshKey((previous) => previous + 1)
                                    }
                                    className="mt-4 rounded-lg bg-blue-600/15 px-4 py-2 text-sm text-blue-400 hover:bg-blue-600/25"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="py-12 text-center">
                                <div className="text-4xl">◷</div>

                                <p className="mt-4 text-sm font-semibold text-slate-300">
                                    No conversations yet
                                </p>

                                <p className="mt-2 text-sm text-slate-500">
                                    Start chatting with an AI assistant to see your conversations here.
                                </p>

                                <button
                                    onClick={() => router.push("/dashboard#assistants")}
                                    className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-500"
                                >
                                    Explore AI Assistants
                                </button>
                            </div>
                        ) : (
                            <div className="mt-6 divide-y divide-white/10">
                                {conversations.map((conversation) => {
                                    const assistant = getAssistant(conversation.botType);

                                    return (
                                        <div
                                            key={conversation._id}
                                            className="flex flex-wrap items-center gap-3 py-5 first:pt-0 last:pb-0"
                                        >
                                            <button
                                                onClick={() =>
                                                    router.push(
                                                        `/chat?bot=${conversation.botType}&conversationId=${conversation._id}`
                                                    )
                                                }
                                                className="flex min-w-0 flex-1 items-center gap-4 rounded-xl px-2 py-2 text-left transition hover:bg-white/5"
                                            >
                                                <div
                                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${assistant.color} text-xl`}
                                                >
                                                    {assistant.icon}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-slate-200">
                                                        {conversation.title || "New Conversation"}
                                                    </p>

                                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                        <span>{assistant.name}</span>
                                                        <span>•</span>
                                                        <span>
                                                            {formatDate(conversation.updatedAt)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <span className="hidden shrink-0 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 sm:inline-block">
                                                    Saved
                                                </span>
                                            </button>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <button
                                                    onClick={() =>
                                                        handleRenameConversation(conversation)
                                                    }
                                                    title="Rename conversation"
                                                    aria-label="Rename conversation"
                                                    className="rounded-lg border border-blue-400/20 px-3 py-2 text-xs text-blue-400 transition hover:bg-blue-500/10"
                                                >
                                                    ✎ Rename
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleDeleteConversation(conversation)
                                                    }
                                                    title="Delete conversation"
                                                    aria-label="Delete conversation"
                                                    className="rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                                                >
                                                    ✕ Delete
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
                        AIHub — Your intelligent workspace
                    </footer>
                </main>
            </div>
        </div>
    );
}