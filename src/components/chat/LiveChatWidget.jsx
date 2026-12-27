"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

const POLL_INTERVAL_MS = 2500;
const LIVE_CHAT_ENABLED = process.env.NEXT_PUBLIC_LIVE_CHAT_ENABLED === "true";
const MAIN_AVATAR = "/chatbot-main-face.webp";
const PROJECTS_AVATAR = "/Projects-Page-Woman.webp";

function messageClassName(message) {
  if (message.senderType === "VISITOR") return "chatbot-message user";

  return "chatbot-message bot";
}

function AssistantReply({ body }) {
  const parts = body.replace(/\*\*([^*]+)\*\*/g, "$1").split(/(\[[^\]\n]+\]\(\/[a-zA-Z0-9][a-zA-Z0-9/_?#=&-]*\))/g);
  return parts.map((part, index) => {
    const link = part.match(/^\[([^\]\n]+)\]\((\/[^)]+)\)$/);
    return index % 2 === 1 && link
      ? <a href={link[2]} key={index}>{link[1]}</a>
      : part;
  });
}

export default function LiveChatWidget() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const isProjectsChat = pathname === "/projects";
  const channel = isProjectsChat ? "PROJECTS" : "MAIN";
  const chatEndpoint = `/api/chat/messages?channel=${channel}`;
  const chatbotAvatar = isProjectsChat ? PROJECTS_AVATAR : MAIN_AVATAR;
  const assistantName = isProjectsChat ? "Melanie · Amigos Immo" : "Amigos Maler";
  const greeting = useMemo(() => ({
    id: `local-greeting-${channel}`,
    senderType: "SYSTEM",
    body: isProjectsChat
      ? "Hello, I’m Melanie. Tell me about your property or planned project and our Projects team will reply here live."
      : "Hello, welcome to Amigos Maler. Send us a message and our team will reply here live.",
    createdAt: new Date().toISOString()
  }), [channel, isProjectsChat]);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [privateMessages, setPrivateMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const bodyRef = useRef(null);

  const loadMessages = useCallback(async () => {
    if (!LIVE_CHAT_ENABLED) return;

    try {
      const response = await fetch(chatEndpoint, { cache: "no-store" });
      const result = await response.json();

      if (response.ok) {
        setMessages([greeting, ...result.messages]);
        setError("");
      }
    } catch {
      setError("Live chat is reconnecting...");
    }
  }, [chatEndpoint, greeting]);

  useEffect(() => {
    if (!LIVE_CHAT_ENABLED) return undefined;

    const initialLoad = window.setTimeout(loadMessages, 0);
    const timer = window.setInterval(loadMessages, POLL_INTERVAL_MS);

    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(timer);
    };
  }, [loadMessages]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, privateMessages, open]);

  async function handleSubmit(event) {
    event.preventDefault();

    const message = draft.trim();

    if (!message || sending) return;

    if (!LIVE_CHAT_ENABLED) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `local-visitor-${Date.now()}`,
          senderType: "VISITOR",
          body: message,
          createdAt: new Date().toISOString()
        },
        {
          id: `local-offline-${Date.now()}`,
          senderType: "SYSTEM",
          body: "Live chat is temporarily closed. Please use WhatsApp or the enquiry form and we will get back to you.",
          createdAt: new Date().toISOString()
        }
      ]);
      setDraft("");
      return;
    }

    setSending(true);
    setError("");
    setDraft("");

    try {
      const response = await fetch(chatEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to send your message.");
        setDraft(message);
        return;
      }

      if (result.privateReply) {
        setPrivateMessages((current) => [...current, {
          id: crypto.randomUUID(),
          senderType: "SYSTEM",
          senderName: "Amigos AI",
          body: result.privateReply,
          createdAt: new Date().toISOString()
        }]);
        return;
      }

      setMessages((currentMessages) => [...currentMessages, result.message]);
      await loadMessages();
    } catch {
      setError("Unable to send right now. Please try again.");
      setDraft(message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={`chatbot-widget ${open ? "open" : ""}`} id="chatbotWidget">
      <div className="chatbot-panel" id="chatbotPanel">
        <div className="chatbot-header">
          <div className="chatbot-header-info">
            <img src={chatbotAvatar} alt={assistantName} className="chatbot-header-avatar" />
            <div>
              <h4>{assistantName}</h4>
              <span className="chatbot-status">
                <i className="chatbot-dot"></i> {t("Live support")}
              </span>
            </div>
          </div>
          <button className="chatbot-close" type="button" onClick={() => { setPrivateMessages([]); setOpen(false); }} aria-label={t("Close chat")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="chatbot-body" id="chatbotBody" ref={bodyRef}>
          {[...messages, ...(isProjectsChat ? [] : privateMessages)]
            .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
            .map((message) => (
            <div className={messageClassName(message)} key={message.id}>
              {message.senderType !== "VISITOR" && (
                <img src={chatbotAvatar} alt="" className="chatbot-msg-avatar" />
              )}
              <div className="chatbot-bubble">
                {message.senderType === "SYSTEM" && message.senderName && <><strong>{message.senderName}</strong><br /></>}
                {message.senderName === "Amigos AI" ? <AssistantReply body={message.body} /> : message.senderType === "VISITOR" ? message.body : t(message.body)}
              </div>
            </div>
          ))}
          {error && (
            <div className="chatbot-message bot">
              <img src={chatbotAvatar} alt="" className="chatbot-msg-avatar" />
              <div className="chatbot-bubble">{t(error)}</div>
            </div>
          )}
        </div>

        <div className="chatbot-footer">
          <form className="chatbot-form" id="chatbotForm" onSubmit={handleSubmit}>
            <input
              type="text"
              id="chatbotInput"
              placeholder={t("Type a message...")}
              autoComplete="off"
              maxLength={1200}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button className="chatbot-send" type="submit" aria-label={t("Send message")} disabled={sending}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>
      </div>

      <button
        className="chatbot-toggle"
        type="button"
        id="chatbotToggle"
        aria-label={t(open ? "Close chat" : "Open chat")}
        aria-expanded={open}
        onClick={() => { if (open) setPrivateMessages([]); setOpen(!open); }}
      >
        <img src={chatbotAvatar} alt={`${t("Chat with")} ${assistantName}`} className="chatbot-toggle-img" />
        <span className="chatbot-badge" title={t("Chat with us")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="currentColor" />
          </svg>
        </span>
        <span className="chatbot-toggle-close-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
      </button>
    </div>
  );
}
