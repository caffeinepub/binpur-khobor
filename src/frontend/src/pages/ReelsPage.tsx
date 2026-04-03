import { Bookmark, Heart, MessageCircle, Share2, VolumeX } from "lucide-react";
import { useState } from "react";

const REELS = [
  {
    user: "Riya Sen",
    handle: "@riya_binpur",
    description: "Evening walk in Binpur market \uD83C\uDF06 #binpur #local",
    likes: "12.4K",
    comments: "842",
    from: "from-purple-900",
    via: "via-purple-800",
    to: "to-indigo-900",
  },
  {
    user: "Food Hub BK",
    handle: "@foodhub_bk",
    description:
      "Making authentic Binpur biryani \uD83C\uDF5B Must try recipe!",
    likes: "8.7K",
    comments: "514",
    from: "from-amber-900",
    via: "via-orange-900",
    to: "to-red-900",
  },
  {
    user: "Amit Travels",
    handle: "@amit_travels",
    description:
      "Hidden gems of Binpur you never knew about \uD83C\uDFDB\uFE0F Part 1",
    likes: "21.3K",
    comments: "1.2K",
    from: "from-teal-900",
    via: "via-teal-800",
    to: "to-cyan-900",
  },
  {
    user: "Style Studio",
    handle: "@style_studio",
    description:
      "Summer collection 2026 preview \uD83D\uDC57 Available now at Binpur Store",
    likes: "5.8K",
    comments: "389",
    from: "from-rose-900",
    via: "via-pink-900",
    to: "to-fuchsia-900",
  },
];

export default function ReelsPage() {
  const [likedReels, setLikedReels] = useState<Set<number>>(new Set());
  const [savedReels, setSavedReels] = useState<Set<number>>(new Set());

  const toggleLike = (idx: number) => {
    setLikedReels((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleSave = (idx: number) => {
    setSavedReels((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="h-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar">
      {REELS.map((reel, idx) => (
        <div
          key={reel.user}
          className={`h-full snap-start relative shrink-0 bg-gradient-to-b ${reel.from} ${reel.via} ${reel.to} flex flex-col`}
          data-ocid={`reels.item.${idx + 1}`}
        >
          {/* Mute indicator */}
          <div className="absolute top-4 right-4 z-10 w-9 h-9 bg-black/40 rounded-full flex items-center justify-center">
            <VolumeX className="w-5 h-5 text-white" />
          </div>

          {/* Play indicator */}
          <div className="flex-1 flex items-center justify-center">
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1.5" />
            </div>
          </div>

          {/* User info */}
          <div className="absolute bottom-6 left-4 right-16 text-white">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-9 h-9 rounded-full gradient-orange flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-xs">
                  {reel.user.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-bold text-sm">{reel.user}</p>
                <p className="text-xs text-white/70">{reel.handle}</p>
              </div>
              <button
                type="button"
                className="ml-2 border border-white/70 text-white text-xs px-3 py-0.5 rounded-full font-bold"
              >
                Follow
              </button>
            </div>
            <p className="text-sm text-white/90 leading-snug">
              {reel.description}
            </p>
          </div>

          {/* Side actions */}
          <div className="absolute right-3 bottom-20 flex flex-col gap-5 items-center">
            <button
              type="button"
              className="flex flex-col items-center gap-0.5"
              onClick={() => toggleLike(idx)}
              data-ocid={`reels.like.button.${idx + 1}`}
            >
              <Heart
                className={`w-7 h-7 transition-colors ${
                  likedReels.has(idx)
                    ? "text-red-500 fill-red-500"
                    : "text-white"
                }`}
              />
              <span className="text-white text-xs font-medium">
                {reel.likes}
              </span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-0.5"
            >
              <MessageCircle className="w-7 h-7 text-white" />
              <span className="text-white text-xs font-medium">
                {reel.comments}
              </span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-0.5"
            >
              <Share2 className="w-7 h-7 text-white" />
              <span className="text-white text-xs font-medium">Share</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-0.5"
              onClick={() => toggleSave(idx)}
              data-ocid={`reels.save.button.${idx + 1}`}
            >
              <Bookmark
                className={`w-7 h-7 transition-colors ${
                  savedReels.has(idx)
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-white"
                }`}
              />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
