
import { useCallback, useEffect, useRef, useState } from "react";
import apiRequest from "../services/api";
import { useAuth } from "../context/authContext";
import "../App.css";

function Chats() {
    const { user } = useAuth();

    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");

    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);

    const [error, setError] = useState("");
    const [messageError, setMessageError] = useState("");

    const messagesEndRef = useRef(null);

    // Fetch all conversations
    const fetchChats = useCallback(async () => {
        try {
            const data = await apiRequest("/chats");

            setChats(data.chats || []);

            // Keep selected conversation updated
            if (selectedChat) {
                const updatedChat = (data.chats || []).find(
                    chat => chat._id === selectedChat._id
                );

                if (updatedChat) {
                    setSelectedChat(updatedChat);
                } else {
                    setSelectedChat(null);
                    setMessages([]);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoadingChats(false);
        }
    }, [selectedChat]);

    useEffect(() => {
        fetchChats();
    }, []);

    // Find the other participant in a personal chat
    const getChatName = (chat) => {
        if (chat.type === "team") {
            return "Team Chat";
        }

        const otherParticipant = chat.participants?.find(
            participant => String(participant._id) !== String(user?.id)
        );

        return otherParticipant?.name || "Personal Chat";
    };

    const getChatImage = (chat) => {
        if (chat.type === "team") {
            return "T";
        }

        return getChatName(chat).charAt(0).toUpperCase();
    };

    // Fetch messages and mark them as read
    const fetchMessages = useCallback(async (chatId) => {
        try {
            const data = await apiRequest(
                `/chats/${chatId}/messages`
            );

            setMessages(data.messages || []);

            await apiRequest(`/chats/${chatId}/read`, {
                method: "PUT"
            });

            // Refresh unread counts
            const chatData = await apiRequest("/chats");
            setChats(chatData.chats || []);

        } catch (err) {
            setMessageError(err.message);
        }
    }, []);

    // Select a conversation and load its messages
    const handleSelectChat = async (chat) => {
        setSelectedChat(chat);
        setMessages([]);
        setMessageError("");
        setLoadingMessages(true);

        try {
            await fetchMessages(chat._id);
        } finally {
            setLoadingMessages(false);
        }
    };

    // Poll selected conversation for new messages
    useEffect(() => {
        if (!selectedChat?._id) return;

        const chatId = selectedChat._id;

        const interval = setInterval(() => {
            fetchMessages(chatId);
        }, 5000);

        return () => clearInterval(interval);
    }, [selectedChat?._id, fetchMessages]);

    // Refresh conversation list periodically
    useEffect(() => {
        const interval = setInterval(() => {
            fetchChats();
        }, 10000);

        return () => clearInterval(interval);
    }, [fetchChats]);

    // Scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    // Send message
    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim() || !selectedChat) return;

        try {
            setSending(true);
            setMessageError("");

            await apiRequest(
                `/chats/${selectedChat._id}/messages`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        content: newMessage.trim()
                    })
                }
            );

            setNewMessage("");

            await fetchMessages(selectedChat._id);
            await fetchChats();

        } catch (err) {
            setMessageError(err.message);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });
    };

    return (
        <div className="chats-page">

            {/* PAGE HEADER */}
            <div className="page-heading chats-heading">
                <div>
                    <h1>Chats</h1>
                    <p>
                        Stay connected with your teams and peers.
                    </p>
                </div>
            </div>

            {error && (
                <p className="chat-error">{error}</p>
            )}

            <div className="chat-container">

                {/* LEFT: CONVERSATION LIST */}
                <aside className="chat-sidebar">

                    <div className="chat-sidebar-header">
                        <h2>Messages</h2>
                        <span>{chats.length}</span>
                    </div>

                    {loadingChats ? (
                        <p className="chat-empty">Loading conversations...</p>
                    ) : chats.length === 0 ? (
                        <div className="chat-empty">
                            <div className="chat-empty-icon">✉</div>
                            <h3>No conversations yet</h3>
                            <p>
                                Your team and personal conversations will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="chat-list">

                            {chats.map(chat => {
                                const isActive =
                                    selectedChat?._id === chat._id;

                                return (
                                    <button
                                        key={chat._id}
                                        className={`chat-list-item ${isActive ? "active" : ""}`}
                                        onClick={() => handleSelectChat(chat)}
                                    >
                                        <div className="chat-avatar">
                                            {getChatImage(chat)}
                                        </div>

                                        <div className="chat-list-details">

                                            <div className="chat-list-top">
                                                <h3>{getChatName(chat)}</h3>

                                                <span className="chat-list-time">
                                                    {chat.lastMessage
                                                        ? formatTime(chat.lastMessage.createdAt)
                                                        : ""}
                                                </span>
                                            </div>

                                            <div className="chat-list-bottom">
                                                <p>
                                                    {chat.lastMessage?.content ||
                                                        (chat.type === "team"
                                                            ? "Team conversation"
                                                            : "Start a conversation")}
                                                </p>

                                                {chat.unreadCount > 0 && (
                                                    <span className="chat-unread-count">
                                                        {chat.unreadCount}
                                                    </span>
                                                )}
                                            </div>

                                            <span className="chat-type-label">
                                                {chat.type === "team"
                                                    ? "Team"
                                                    : "Personal"}
                                            </span>

                                        </div>
                                    </button>
                                );
                            })}

                        </div>
                    )}

                </aside>

                {/* RIGHT: CHAT WINDOW */}
                <section className="chat-main">

                    {!selectedChat ? (
                        <div className="chat-welcome">
                            <div className="chat-welcome-icon">✉</div>
                            <h2>Your conversations, all in one place</h2>
                            <p>
                                Select a conversation to start messaging.
                            </p>
                        </div>
                    ) : (
                        <>

                            {/* CHAT HEADER */}
                            <div className="chat-header">

                                <div className="chat-avatar">
                                    {getChatImage(selectedChat)}
                                </div>

                                <div>
                                    <h2>{getChatName(selectedChat)}</h2>
                                    <p>
                                        {selectedChat.type === "team"
                                            ? "Team conversation"
                                            : "Personal conversation"}
                                    </p>
                                </div>

                            </div>

                            {/* MESSAGE AREA */}
                            <div className="chat-messages">

                                {loadingMessages ? (
                                    <p className="chat-empty">
                                        Loading messages...
                                    </p>
                                ) : messages.length === 0 ? (
                                    <div className="chat-empty">
                                        <h3>No messages yet</h3>
                                        <p>
                                            Send the first message to get the conversation started.
                                        </p>
                                    </div>
                                ) : (
                                    messages.map(message => {
                                        const isOwnMessage =
                                            String(message.sender?._id) ===
                                            String(user?.id);

                                        return (
                                            <div
                                                key={message._id}
                                                className={`message-row ${isOwnMessage ? "own-message" : "other-message"}`}
                                            >

                                                <div className="message-bubble">

                                                    {!isOwnMessage && (
                                                        <span className="message-sender">
                                                            {message.sender?.name || "Student"}
                                                        </span>
                                                    )}

                                                    <p>{message.content}</p>

                                                    <span className="message-time">
                                                        {formatDate(message.createdAt)} ·{" "}
                                                        {formatTime(message.createdAt)}
                                                    </span>

                                                </div>

                                            </div>
                                        );
                                    })
                                )}

                                <div ref={messagesEndRef} />

                            </div>

                            {messageError && (
                                <p className="chat-error">
                                    {messageError}
                                </p>
                            )}

                            {/* MESSAGE INPUT */}
                            <form
                                className="chat-input-area"
                                onSubmit={handleSendMessage}
                            >
                                <input
                                    type="text"
                                    placeholder="Write a message..."
                                    value={newMessage}
                                    onChange={(e) =>
                                        setNewMessage(e.target.value)
                                    }
                                    maxLength={2000}
                                />

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={sending || !newMessage.trim()}
                                >
                                    {sending ? "Sending..." : "Send"}
                                </button>
                            </form>

                        </>
                    )}

                </section>

            </div>
        </div>
    );
}

export default Chats;
