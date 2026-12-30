import { useState } from "react";
import { Send, Loader2 } from "lucide-react";

const MAX_LENGTH = 2000;

function ChatInput({ onSend, disabled = false, isSending = false }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled || isSending) return;
    onSend(trimmed);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
    >
      <div className="flex items-end gap-2 bg-slate-100 dark:bg-slate-800/80 rounded-2xl p-1.5 pl-3 border border-slate-200/80 dark:border-slate-700/80 focus-within:border-blue-500 dark:focus-within:border-blue-500 transition-colors">
        <textarea
          rows={1}
          value={text}
          maxLength={MAX_LENGTH}
          disabled={disabled || isSending}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about lost or found items..."
          className="
            flex-1 bg-transparent resize-none outline-none
            text-sm text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            py-1.5 max-h-24
          "
        />

        <button
          type="submit"
          disabled={!text.trim() || disabled || isSending}
          aria-label="Send message"
          className="
            w-9 h-9 rounded-xl shrink-0 flex items-center justify-center
            bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700
            text-white disabled:text-slate-500 dark:disabled:text-slate-400
            transition-colors
          "
        >
          {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </div>

      {text.length > MAX_LENGTH - 200 && (
        <div className="text-[10px] text-right text-slate-400 mt-1 pr-1">
          {text.length}/{MAX_LENGTH}
        </div>
      )}
    </form>
  );
}

export default ChatInput;
