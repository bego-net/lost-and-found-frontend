import { useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  MapPin,
  Tag,
  Calendar,
  ImageOff,
  ArrowUpRight,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { toImageUrl } from "../../lib/utils";
import { getCategoryLabel } from "../../config/categories";

const STATUS_STYLES = {
  open: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200/70 dark:border-blue-800/70",
  lost: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/70",
  found: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/70",
  claimed: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/70",
  resolved: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  returned: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/70",
};

function ChatItemCard({ item, onNavigate }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  if (!item) return null;

  const itemId = item.itemId || item._id;
  const rawImage = item.image || (Array.isArray(item.images) ? item.images[0] : null);
  const imageSrc = !imgError && rawImage ? toImageUrl(rawImage) : null;
  const hasSimilarity = typeof item.similarity === "number";

  const rawDate = item.dateLostOrFound || item.createdAt;
  const formattedDate = rawDate && dayjs(rawDate).isValid() ? dayjs(rawDate).format("MMM D, YYYY") : null;

  const statusKey = typeof item.status === "string" ? item.status.toLowerCase() : "";
  const statusClass =
    STATUS_STYLES[statusKey] ||
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700";

  const ownerName = item.owner?.name;
  const rawOwnerImg = item.owner?.profileImage;
  const hasValidOwnerImg =
    !avatarError &&
    typeof rawOwnerImg === "string" &&
    rawOwnerImg.trim() !== "" &&
    rawOwnerImg !== "/uploads/default-profile.png";
  const ownerImgSrc = hasValidOwnerImg ? toImageUrl(rawOwnerImg) : null;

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
        w-full text-left group flex flex-col gap-2.5 p-3 rounded-2xl
        bg-white dark:bg-slate-900
        border border-slate-200/80 dark:border-slate-700/80
        hover:border-blue-400 dark:hover:border-blue-500
        shadow-sm hover:shadow-md transition-all duration-200
      "
    >
      {/* Top Row: Thumbnail + Title + Badges */}
      <div className="flex items-start gap-3">
        <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200/60 dark:border-slate-700/60">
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

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {item.title || "Untitled Item"}
            </h4>
            <ArrowUpRight
              size={14}
              className="shrink-0 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-0.5"
            />
          </div>

          {/* Badges Row */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {item.type && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white ${
                  item.type === "lost" ? "bg-rose-500" : "bg-emerald-500"
                }`}
              >
                {item.type}
              </span>
            )}

            {item.status && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize border ${statusClass}`}
              >
                {item.status}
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
        </div>
      </div>

      {/* Description (if present) */}
      {item.description && (
        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {item.description}
        </p>
      )}

      {/* Metadata Footer: Location, Date, Owner */}
      {(item.location || formattedDate || ownerName) && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            {item.location && (
              <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                <MapPin size={11} className="shrink-0 text-slate-400" />
                <span className="truncate">{item.location}</span>
              </span>
            )}

            {formattedDate && (
              <span className="inline-flex items-center gap-1 shrink-0">
                <Calendar size={11} className="shrink-0 text-slate-400" />
                <span>{formattedDate}</span>
              </span>
            )}
          </div>

          {ownerName && (
            <span className="inline-flex items-center gap-1.5 shrink-0 text-slate-600 dark:text-slate-300 font-medium">
              {ownerImgSrc ? (
                <img
                  src={ownerImgSrc}
                  alt={ownerName}
                  className="w-4 h-4 rounded-full object-cover"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                  <UserIcon size={10} className="text-slate-500 dark:text-slate-300" />
                </span>
              )}
              <span className="truncate max-w-[90px]">{ownerName}</span>
            </span>
          )}
        </div>
      )}
    </button>
  );
}

export default ChatItemCard;
