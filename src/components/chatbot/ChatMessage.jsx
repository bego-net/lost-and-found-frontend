import { useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { Bot, User as UserIcon, ChevronDown, ChevronUp } from "lucide-react";
import ChatItemCard from "./ChatItemCard";
import SafeMarkdown from "./SafeMarkdown";

const LONG_WITH_CARDS_THRESHOLD = 420;

function ChatMessage({ message, isLatestAssistant = false, onNavigate }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const isUser = message?.role === "user";
  const items = Array.isArray(message?.attachedItems)
    ? message.attachedItems
    : Array.isArray(message?.items)
    ? message.items
    : [];
  const suggestedActions =
    isLatestAssistant && Array.isArray(message?.suggestedActions)
      ? message.suggestedActions
      : [];

  const contentText = String(message?.content || "");
  const shouldCollapseLongText =
    !isUser && items.length > 0 && contentText.length > LONG_WITH_CARDS_THRESHOLD;
  const displayContent =
    shouldCollapseLongText && !expanded
      ? `${contentText.slice(0, LONG_WITH_CARDS_THRESHOLD).trimEnd()}...`
      : contentText;

  return (
    <div className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
          <Bot size={15} />
        </div>
      )}

      <div className={`max-w-[85%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`px-3.5 py-2.5 rounded-2xl break-words ${
            isUser
              ? "bg-blue-600 text-white rounded-br-sm shadow-sm text-[13px] leading-relaxed whitespace-pre-wrap"
              : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm border border-slate-200/60 dark:border-slate-700/60"
          }`}
        >
          {isUser ? contentText : <SafeMarkdown content={displayContent} />}

          {shouldCollapseLongText && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {expanded ? (
                <>
                  Show less <ChevronUp size={12} />
                </>
              ) : (
                <>
                  Read full response <ChevronDown size={12} />
                </>
              )}
            </button>
          )}
        </div>

        {/* Structured Item Result Cards */}
        {!isUser && items.length > 0 && (
          <div className="w-full mt-2.5 space-y-2">
            {items.length > 1 && (
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
                {items.length} items found
              </p>
            )}
            {items.map((item, idx) => (
              <ChatItemCard
                key={item.itemId || item._id || idx}
                item={item}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}

        {/* Suggested Navigation Actions */}
        {!isUser && suggestedActions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {suggestedActions.map((action, idx) => (
              <button
                key={`${action.route}-${idx}`}
                type="button"
                onClick={() => {
                  if (action.route) {
                    navigate(action.route);
                    if (onNavigate) onNavigate();
                  }
                }}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        {message?.createdAt && (
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 px-1">
            {dayjs(message.createdAt).format("h:mm A")}
          </span>
        )}
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
          <UserIcon size={14} />
        </div>
      )}
    </div>
  );
}

export default ChatMessage;
