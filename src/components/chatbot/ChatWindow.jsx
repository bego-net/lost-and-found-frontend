import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  X,
  SquarePen,
  History,
  AlertCircle,
  Loader2,
  LogIn,
  Sparkles,
} from "lucide-react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import ConversationHistory from "./ConversationHistory";

const STARTER_PROMPTS = [
  "I lost my black wallet",
  "Show recently found phones",
  "How do I report a lost item?",
];

function ChatWindow({
  isAuthenticated,
  messages = [],
  conversations = [],
  currentConversationId = null,
  showHistory = false,
  isSending = false,
  isLoadingHistory = false,
  isLoadingConversation = false,
  archivingId = null,
  error = "",
  onClose,
  onSendMessage,
  onNewConversation,
  onToggleHistory,
  onSelectConversation,
  onArchiveConversation,
  onDismissError,
}) {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!showHistory && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, showHistory]);

  let lastAssistantIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i]?.role === "assistant") {
      lastAssistantIndex = i;
      break;
    }
  }

  return (
    <div
      className="
        fixed inset-x-3 bottom-20 top-16
        sm:inset-auto sm:bottom-24 sm:right-6
        sm:w-[400px] md:w-[420px] sm:h-[600px] sm:max-h-[calc(100vh-8rem)]
        flex flex-col overflow-hidden
        rounded-[1.75rem]
        bg-white dark:bg-slate-900
        border border-slate-200 dark:border-slate-800
        shadow-[0_20px_60px_rgba(0,0,0,0.22)]
      "
      role="dialog"
      aria-label="Lost & Found AI Assistant"
    >
      {/* Top Brand Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-purple-500 to-emerald-500 shrink-0" />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <Bot size={19} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              Lost &amp; Found AI Assistant
            </h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {isSending ? "Searching & thinking..." : "Online · Grounded search"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isAuthenticated && (
            <>
              <button
                type="button"
                onClick={onNewConversation}
                title="New conversation"
                aria-label="New conversation"
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <SquarePen size={17} />
              </button>
              <button
                type="button"
                onClick={onToggleHistory}
                title="Conversation history"
                aria-label="Conversation history"
                className={`p-2 rounded-xl transition-colors ${
                  showHistory
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <History size={17} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Close chat"
            aria-label="Close chat"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Unauthenticated Gate */}
      {!isAuthenticated ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
            <LogIn size={26} />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Sign in to use the AI Assistant
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-[260px] leading-relaxed">
            Log in to search lost and found items with AI, check potential matches, and save your conversation history.
          </p>
          <div className="flex items-center gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/login");
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/register");
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      ) : showHistory ? (
        <ConversationHistory
          conversations={conversations}
          currentConversationId={currentConversationId}
          isLoading={isLoadingHistory}
          archivingId={archivingId}
          onSelect={onSelectConversation}
          onArchive={onArchiveConversation}
          onBack={onToggleHistory}
        />
      ) : (
        <>
          {/* Error Banner */}
          {error && (
            <div className="mx-3 mt-2.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="text-rose-500 hover:text-rose-700 dark:hover:text-rose-200"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {isLoadingConversation ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Loader2 size={24} className="animate-spin text-blue-600 mb-2" />
                <span className="text-xs font-medium">Loading conversation...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600/10 to-purple-600/10 dark:from-blue-500/20 dark:to-purple-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                  <Sparkles size={22} />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  How can I help you today?
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[270px]">
                  Ask me to search lost or found items, check potential AI matches, or guide you through reporting an item.
                </p>

                <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isSending}
                      onClick={() => onSendMessage(prompt)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200/70 dark:border-slate-700 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <ChatMessage
                    key={msg._id || `${msg.role}-${idx}`}
                    message={msg}
                    isLatestAssistant={idx === lastAssistantIndex}
                    onNavigate={() => {
                      if (window.innerWidth < 640) onClose();
                    }}
                  />
                ))}

                {isSending && (
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                      <Bot size={15} />
                    </div>
                    <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Loader2 size={14} className="animate-spin text-blue-600" />
                      <span>Thinking...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <ChatInput
            onSend={onSendMessage}
            disabled={isLoadingConversation}
            isSending={isSending}
          />
        </>
      )}
    </div>
  );
}

export default ChatWindow;
