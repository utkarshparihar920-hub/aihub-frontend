"use client";

import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { useRouter, useSearchParams } from "next/navigation";

const assistants = {
    general: {
        name: "General AI",
        description: "Your everyday AI assistant. Ask me anything!",
        icon: "✦",
        placeholder: "Ask me anything...",
    },
    fitness: {
        name: "Fitness Assistant",
        description: "Let's work on your fitness and healthy lifestyle.",
        icon: "🏋️",
        placeholder: "Ask about workouts, fitness, or healthy habits...",
    },
    education: {
        name: "Education Assistant",
        description: "Let's learn something new together.",
        icon: "📚",
        placeholder: "Ask about a subject or learning topic...",
    },
    coding: {
        name: "Coding Assistant",
        description: "Your programming and development assistant.",
        icon: "💻",
        placeholder: "Ask a programming or coding question...",
    },
    business: {
        name: "Business Assistant",
        description: "Let's explore your business ideas and strategies.",
        icon: "📊",
        placeholder: "Ask about business ideas or strategies...",
    },
};

function ChatContent() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();

    const selectedBot = searchParams.get("bot");
    const conversationId = searchParams.get("conversationId");

    const botId =
        selectedBot && assistants[selectedBot]
            ? selectedBot
            : "general";

    const currentAssistant = assistants[botId];

    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [activeConversationId, setActiveConversationId] = useState(null);
    const [loadingConversation, setLoadingConversation] = useState(false);

    // Redirect unauthenticated users to Login
    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [loading, user, router]);

    // Load an existing conversation when its ID is present
    useEffect(() => {
        if (loading || !user) {
            return;
        }

        let cancelled = false;

        const loadConversation = async () => {
            setMessages([]);
            setMessage("");
            setError("");
            setActiveConversationId(conversationId || null);

            if (!conversationId) {
                setLoadingConversation(false);
                return;
            }

            try {
                setLoadingConversation(true);

                const response = await api.get(
                    `/chat/conversations/${conversationId}/messages`
                );

                if (cancelled) return;

                const data = response.data;

                // Ensure the conversation belongs to the selected assistant
                if (data.conversation?.botType !== botId) {
                    setActiveConversationId(null);
                    setError(
                        "This conversation belongs to a different AI assistant."
                    );
                    return;
                }

                setMessages(data.messages || []);
                setActiveConversationId(conversationId);
            } catch (err) {
                if (cancelled) return;

                console.error(
                    "Failed to load conversation:",
                    err.response?.data || err.message
                );

                setActiveConversationId(null);

                setError(
                    err.response?.data?.message ||
                    "Failed to load this conversation. Please try again."
                );
            } finally {
                if (!cancelled) {
                    setLoadingConversation(false);
                }
            }
        };

        loadConversation();

        return () => {
            cancelled = true;
        };
    }, [botId, conversationId, loading, user]);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    const handleSend = async (e) => {
        e.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || sending) return;

        setError("");
        setSending(true);
        setMessage("");

        setMessages((prev) => [
            ...prev,
            { role: "user", content: trimmedMessage },
        ]);

        try {
            const response = await api.post("/chat/send", {
                message: trimmedMessage,
                botType: botId,
                ...(activeConversationId && {
                    conversationId: activeConversationId,
                }),
            });

            const data = response.data;

            setActiveConversationId(data.conversationId);

            setMessages((prev) => [
                ...prev,
                data.assistantMessage,
            ]);

            // Keep the conversation ID in the URL so refreshes reopen it
            if (data.conversationId && !conversationId) {
                router.replace(
                    `/chat?bot=${botId}&conversationId=${data.conversationId}`,
                    { scroll: false }
                );
            }
        } catch (err) {
            console.error(
                "Failed to send message:",
                err.response?.data || err.message
            );

            setMessages((prev) => prev.slice(0, -1));
            setMessage(trimmedMessage);

            setError(
                err.response?.data?.message ||
                "Failed to get an AI response. Please try again."
            );
        } finally {
            setSending(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen bg-[#080F1E] text-white flex items-center justify-center">
                Loading...
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#080F1E] text-white flex flex-col">

            <header className="border-b border-slate-800 px-5 py-4 flex items-center justify-between">

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push("/dashboard")}
                        className="rounded-lg bg-[#111C30] px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
                    >
                        ← Dashboard
                    </button>

                    <div>
                        <h1 className="text-lg font-bold text-blue-400">
                            AIHub
                        </h1>

                        <p className="text-xs text-slate-500">
                            {currentAssistant.name}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 hover:bg-red-500/20"
                >
                    Logout
                </button>

            </header>

            <section className="flex-1 w-full max-w-4xl mx-auto p-4 flex flex-col">

                <div className="flex-1 space-y-4 py-6">

                    {loadingConversation && (
                        <div className="text-center mt-20 text-sm text-slate-400">
                            Loading your previous conversation...
                        </div>
                    )}

                    {!loadingConversation && messages.length === 0 && (
                        <div className="text-center mt-20">

                            <div className="text-5xl mb-5">
                                {currentAssistant.icon}
                            </div>

                            <h2 className="text-3xl font-bold mb-3">
                                {currentAssistant.name}
                            </h2>

                            <p className="text-slate-400">
                                {currentAssistant.description}
                            </p>

                            <p className="text-sm text-slate-500 mt-3">
                                Start a conversation whenever you are ready.
                            </p>

                        </div>
                    )}

                    {messages.map((item, index) => (
                        <div
                            key={item._id || index}
                            className={`flex ${item.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-3 whitespace-pre-wrap ${item.role === "user"
                                        ? "bg-blue-600"
                                        : "bg-[#111C30] border border-slate-700"
                                    }`}
                            >
                                {item.content || item.message || item.text}
                            </div>
                        </div>
                    ))}

                    {sending && (
                        <div className="text-sm text-slate-400">
                            Gemini is thinking...
                        </div>
                    )}

                </div>

                {error && (
                    <p className="text-sm text-red-400 mb-3">
                        {error}
                    </p>
                )}

                <form
                    onSubmit={handleSend}
                    className="rounded-2xl border border-slate-700 bg-[#111C30] p-4"
                >

                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend(e);
                            }
                        }}
                        placeholder={currentAssistant.placeholder}
                        rows={3}
                        disabled={loadingConversation}
                        className="w-full resize-none bg-transparent text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
                    />

                    <div className="flex justify-end border-t border-slate-700 pt-3">

                        <button
                            type="submit"
                            disabled={
                                !message.trim() ||
                                sending ||
                                loadingConversation
                            }
                            className="rounded-lg bg-blue-600 px-5 py-2 font-medium hover:bg-blue-700 disabled:opacity-40"
                        >
                            {sending ? "Sending..." : "Send"}
                        </button>

                    </div>

                </form>

            </section>

        </main>
    );
}

export default function ChatPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#080F1E] text-white flex items-center justify-center">
                    Loading chat...
                </div>
            }
        >
            <ChatContent />
        </Suspense>
    );
}