import dayjs from "dayjs";
import { MessageSquare, Archive, Loader2, ArrowLeft } from "lucide-react";

function ConversationHistory({
  conversations = [],
  currentConversationId = null,
  isLoading = false,
  archivingId = null,
  onSelect,
  onArchive,
  onBack,
}) {
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-slate-950/40">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to chat
        </button>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          History
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
            <Loader2 size={24} className="animate-spin text-blue-600 mb-2" />
            <span className="text-xs font-medium">Loading conversations...</span>
          </div>
        ) : conversations.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
              <MessageSquare size={22} />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No conversations yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Start a new chat to search items, check matches, or get reporting help.
            </p>
          </div>
        ) : (
          conversations.map((convo) => {
            const isActive = convo._id === currentConversationId;
            const isArchiving = archivingId === convo._id;

            return (
              <div
                key={convo._id}
                onClick={() => onSelect(convo._id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(convo._id);
                  }
                }}
                className={`
                  group flex items-center justify-between gap-2 p-3 rounded-2xl cursor-pointer
                  border transition-all duration-200
                  ${
                    isActive
                      ? "bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700"
                      : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700"
                  }
                `}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {convo.title || "New Chat"}
                  </p>
                  {convo.lastMessageAt && (
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {dayjs(convo.lastMessageAt).format("MMM D, YYYY · h:mm A")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isArchiving}
                  title="Archive conversation"
                  aria-label="Archive conversation"
                  onClick={(e) => {
                    e.stopPropagation();
                    onArchive(convo._id);
                  }}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors shrink-0"
                >
                  {isArchiving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Archive size={14} />
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ConversationHistory;
