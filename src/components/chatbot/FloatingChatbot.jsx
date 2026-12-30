import { useState, useContext, useEffect, useCallback } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquareText, X } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import {
  sendChatMessage,
  listConversations,
  getConversation,
  archiveConversation,
  mapChatbotError,
} from "../../api/chatbotApi";
import ChatWindow from "./ChatWindow";

function FloatingChatbot() {
  const { token } = useContext(AuthContext);
  const isAuthenticated = Boolean(token);

  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);

  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [archivingId, setArchivingId] = useState(null);
  const [error, setError] = useState("");

  // Clear state when user logs out
  useEffect(() => {
    if (!token) {
      setConversationId(null);
      setMessages([]);
      setConversations([]);
      setShowHistory(false);
      setError("");
    }
  }, [token]);

  const fetchConversations = useCallback(async () => {
    if (!token) return;
    setIsLoadingHistory(true);
    try {
      const data = await listConversations({ page: 1, limit: 20 });
      setConversations(Array.isArray(data?.conversations) ? data.conversations : []);
    } catch (err) {
      setError(mapChatbotError(err));
    } finally {
      setIsLoadingHistory(false);
    }
  }, [token]);

  const handleToggleHistory = () => {
    const next = !showHistory;
    setShowHistory(next);
    if (next) {
      fetchConversations();
    }
  };

  const handleNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setShowHistory(false);
    setError("");
  };

  const handleSelectConversation = async (id) => {
    if (!id || isLoadingConversation) return;
    setError("");
    setIsLoadingConversation(true);
    setShowHistory(false);
    try {
      const data = await getConversation(id);
      const convo = data?.conversation;
      if (convo) {
        setConversationId(convo._id);
        setMessages(Array.isArray(convo.messages) ? convo.messages : []);
      }
    } catch (err) {
      setError(mapChatbotError(err));
    } finally {
      setIsLoadingConversation(false);
    }
  };

  const handleArchiveConversation = async (id) => {
    if (!id || archivingId) return;
    setArchivingId(id);
    setError("");
    try {
      await archiveConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (conversationId === id) {
        setConversationId(null);
        setMessages([]);
      }
    } catch (err) {
      setError(mapChatbotError(err));
    } finally {
      setArchivingId(null);
    }
  };

  const handleSendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isSending || !isAuthenticated) return;

    setError("");
    setIsSending(true);

    const optimisticUserMsg = {
      _id: `temp-user-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);

    try {
      const data = await sendChatMessage({
        message: trimmed,
        conversationId,
      });

      const replyText =
        typeof data?.reply === "string" && data.reply.trim()
          ? data.reply
          : "I couldn't generate a response. Please try again.";

      if (data?.conversationId) {
        setConversationId(data.conversationId);
      }

      const assistantMsg = {
        _id: `assistant-${Date.now()}`,
        role: "assistant",
        content: replyText,
        attachedItems: Array.isArray(data?.items) ? data.items : [],
        suggestedActions: Array.isArray(data?.suggestedActions) ? data.suggestedActions : [],
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(mapChatbotError(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbot-window"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <ChatWindow
              isAuthenticated={isAuthenticated}
              messages={messages}
              conversations={conversations}
              currentConversationId={conversationId}
              showHistory={showHistory}
              isSending={isSending}
              isLoadingHistory={isLoadingHistory}
              isLoadingConversation={isLoadingConversation}
              archivingId={archivingId}
              error={error}
              onClose={() => setIsOpen(false)}
              onSendMessage={handleSendMessage}
              onNewConversation={handleNewConversation}
              onToggleHistory={handleToggleHistory}
              onSelectConversation={handleSelectConversation}
              onArchiveConversation={handleArchiveConversation}
              onDismissError={() => setError("")}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Circular Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
        className="
          w-14 h-14 rounded-full
          bg-gradient-to-br from-blue-600 via-blue-600 to-purple-600
          hover:from-blue-700 hover:to-purple-700
          text-white
          shadow-[0_10px_30px_rgba(37,99,235,0.4)]
          hover:shadow-[0_14px_36px_rgba(37,99,235,0.55)]
          hover:scale-105 active:scale-95
          transition-all duration-200
          flex items-center justify-center
        "
      >
        {isOpen ? <X size={24} /> : <MessageSquareText size={24} />}
      </button>
    </div>
  );
}

export default FloatingChatbot;
