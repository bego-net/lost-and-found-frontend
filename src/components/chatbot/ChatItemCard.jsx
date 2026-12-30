import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Tag, ImageOff, ArrowUpRight, Sparkles } from "lucide-react";
import { toImageUrl } from "../../lib/utils";
import { getCategoryLabel } from "../../config/categories";

function ChatItemCard({ item, onNavigate }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  if (!item) return null;

  const itemId = item.itemId || item._id;
  const imageSrc = !imgError && item.image ? toImageUrl(item.image) : null;
  const hasSimilarity = typeof item.similarity === "number";

  const handleClick = () => {
    if (!itemId) return;
    navigate(`/item/${itemId}`);
    if (onNavigate) onNavigate();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="
        w-full text-left group flex items-center gap-3 p-2.5 rounded-2xl
        bg-white dark:bg-slate-900
        border border-slate-200/80 dark:border-slate-700/80
        hover:border-blue-400 dark:hover:border-blue-500
        hover:shadow-md transition-all duration-200
      "
    >
      {/* Thumbnail */}
      <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={item.title || "Item"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <ImageOff size={18} className="text-slate-400" />
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {item.title || "Untitled Item"}
          </h4>
          <ArrowUpRight
            size={14}
            className="shrink-0 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          {item.type && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${
                item.type === "lost" ? "bg-rose-500" : "bg-emerald-500"
              }`}
            >
              {item.type}
            </span>
          )}

          {item.category && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              <Tag size={10} />
              {getCategoryLabel(item.category)}
            </span>
          )}

          {hasSimilarity && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
              <Sparkles size={10} />
              Potential match · {Math.round(item.similarity)}%
            </span>
          )}
        </div>

        {item.location && (
          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
        )}
      </div>
    </button>
  );
}

export default ChatItemCard;
