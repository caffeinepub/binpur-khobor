import type { ProductTag, Reel, ReelComment } from "@/backend.d";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import {
  Heart,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Share2,
  ShoppingBag,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type ExtendedActor = {
  getApprovedReels(): Promise<Reel[]>;
  likeReel(reelId: bigint): Promise<boolean>;
  addReelComment(reelId: bigint, text: string): Promise<bigint>;
  getReelComments(reelId: bigint): Promise<ReelComment[]>;
  createReel(
    videoUrl: string,
    thumbnailUrl: string,
    title: string,
    description: string,
    productTag: ProductTag | null,
  ): Promise<bigint>;
};

const SAMPLE_REELS = [
  {
    id: BigInt(-1),
    creatorId: null as any,
    videoUrl: "",
    thumbnailUrl: "",
    title: "Evening at Binpur Market",
    description:
      "Watch the vibrant street life at Binpur Market during golden hour.",
    productTag: null,
    approvalStatus: { approved: null } as any,
    likesCount: BigInt(1240),
    commentsCount: BigInt(84),
    createdAt: BigInt(Date.now() * 1_000_000),
    gradient: "from-purple-900 via-purple-800 to-indigo-900",
    creator: "Riya Sen",
  },
  {
    id: BigInt(-2),
    creatorId: null as any,
    videoUrl: "",
    thumbnailUrl: "",
    title: "Binpur Biryani Recipe",
    description: "Authentic Binpur-style biryani — must try! Feeds 4 people.",
    productTag: {
      productId: "food001",
      productName: "Chicken Biryani (Full)",
      productPrice: BigInt(360),
      productImageUrl: "",
    },
    approvalStatus: { approved: null } as any,
    likesCount: BigInt(870),
    commentsCount: BigInt(52),
    createdAt: BigInt(Date.now() * 1_000_000),
    gradient: "from-amber-900 via-orange-900 to-red-900",
    creator: "Food Hub BK",
  },
  {
    id: BigInt(-3),
    creatorId: null as any,
    videoUrl: "",
    thumbnailUrl: "",
    title: "Summer Collection 2026",
    description:
      "New summer collection is now live on Binpur Store. Limited stock!",
    productTag: {
      productId: "fashion001",
      productName: "Cotton Kurta Set",
      productPrice: BigInt(649),
      productImageUrl: "",
    },
    approvalStatus: { approved: null } as any,
    likesCount: BigInt(580),
    commentsCount: BigInt(39),
    createdAt: BigInt(Date.now() * 1_000_000),
    gradient: "from-rose-900 via-pink-900 to-fuchsia-900",
    creator: "Style Studio",
  },
];

const GRADIENT_OPTIONS = [
  "from-purple-900 via-purple-800 to-indigo-900",
  "from-amber-900 via-orange-900 to-red-900",
  "from-teal-900 via-teal-800 to-cyan-900",
  "from-rose-900 via-pink-900 to-fuchsia-900",
  "from-blue-900 via-blue-800 to-violet-900",
  "from-green-900 via-emerald-900 to-teal-900",
];

type ReelWithMeta = (typeof SAMPLE_REELS)[0] & {
  gradient?: string;
  creator?: string;
};

function ProductSheet({
  tag,
  onClose,
}: {
  tag: ProductTag;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/60 z-30 flex items-end"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="w-full bg-gray-900 rounded-t-3xl p-5 border-t border-gray-700"
        data-ocid="reels.product.modal"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-base text-white">
              {tag.productName}
            </h3>
            <p className="text-2xl font-black text-amber-400 mt-1">
              ₹{Number(tag.productPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-800 ml-3"
            data-ocid="reels.product.close_button"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => {
              toast.success("Added to cart!");
              onClose();
            }}
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl"
            data-ocid="reels.product.add_to_cart.button"
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Add to Cart
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-gray-700 text-gray-300 rounded-xl"
            data-ocid="reels.product.cancel_button"
          >
            Close
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CommentSheet({
  reel,
  onClose,
  actor,
}: {
  reel: ReelWithMeta;
  onClose: () => void;
  actor: any;
}) {
  const [comments, setComments] = useState<ReelComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!actor || reel.id < 0) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const list = await (actor as unknown as ExtendedActor).getReelComments(
          reel.id,
        );
        setComments(list);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, [actor, reel.id]);

  const handleSend = async () => {
    if (!text.trim() || !actor || reel.id < 0) return;
    setSending(true);
    try {
      await (actor as unknown as ExtendedActor).addReelComment(
        reel.id,
        text.trim(),
      );
      setText("");
      const list = await (actor as unknown as ExtendedActor).getReelComments(
        reel.id,
      );
      setComments(list);
    } catch {
      toast.error("Failed to post comment");
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/60 z-30 flex items-end"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="w-full bg-gray-900 rounded-t-3xl border-t border-gray-700 flex flex-col"
        style={{ maxHeight: "70%" }}
        data-ocid="reels.comments.modal"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-800">
          <h3 className="font-display font-bold text-sm text-white">
            Comments ({Number(reel.commentsCount)})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-800"
            data-ocid="reels.comments.close_button"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto hide-scrollbar px-4 py-3 space-y-3">
          {loading ? (
            <p className="text-sm text-gray-500 text-center py-4">Loading...</p>
          ) : comments.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No comments yet. Be the first!
            </p>
          ) : (
            comments.map((c, i) => (
              <div
                key={c.id.toString()}
                data-ocid={`reels.comment.item.${i + 1}`}
              >
                <p className="text-xs font-semibold text-amber-400">
                  {c.authorName}
                </p>
                <p className="text-sm text-gray-300 mt-0.5">{c.text}</p>
              </div>
            ))
          )}
        </div>
        <div className="border-t border-gray-800 px-4 py-3 flex gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleSend();
            }}
            placeholder="Add a comment..."
            className="flex-1 bg-gray-800 border-gray-700 text-white text-sm rounded-xl h-10"
            data-ocid="reels.comments.input"
          />
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={sending || !text.trim()}
            className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0 disabled:opacity-50"
            data-ocid="reels.comments.submit_button"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function UploadModal({ onClose, actor }: { onClose: () => void; actor: any }) {
  const [videoUrl, setVideoUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hasProductTag, setHasProductTag] = useState(false);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!videoUrl.trim()) {
      toast.error("Video URL is required");
      return;
    }
    if (!actor) return;
    setSubmitting(true);
    try {
      const productTag: ProductTag | null =
        hasProductTag && productName.trim()
          ? {
              productId: `prod_${Date.now()}`,
              productName: productName.trim(),
              productPrice: BigInt(Number(productPrice) || 0),
              productImageUrl: "",
            }
          : null;
      await (actor as unknown as ExtendedActor).createReel(
        videoUrl.trim(),
        "",
        title.trim(),
        description.trim(),
        productTag,
      );
      toast.success("Reel submitted for admin approval!");
      onClose();
    } catch {
      toast.error("Failed to upload reel");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 z-50 flex items-end justify-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="bg-gray-900 rounded-t-3xl border-t border-gray-700 p-5 w-full max-w-[430px] max-h-[85vh] overflow-y-auto hide-scrollbar"
        data-ocid="reels.upload.modal"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-lg text-white">
            Upload Reel
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-800"
            data-ocid="reels.upload.close_button"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Video URL <span className="text-red-400">*</span>
            </Label>
            <Input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="bg-gray-800 border-gray-700 text-white"
              data-ocid="reels.upload.url.input"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Title <span className="text-red-400">*</span>
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Your reel title"
              className="bg-gray-800 border-gray-700 text-white"
              data-ocid="reels.upload.title.input"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
              Description
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers what this is about..."
              rows={2}
              className="bg-gray-800 border-gray-700 text-white resize-none"
              data-ocid="reels.upload.description.textarea"
            />
          </div>
          <div className="bg-gray-800 rounded-xl p-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Tag a Product
                </p>
                <p className="text-xs text-gray-500">
                  Let viewers buy directly from reel
                </p>
              </div>
              <Switch
                checked={hasProductTag}
                onCheckedChange={setHasProductTag}
                data-ocid="reels.upload.product_tag.switch"
              />
            </div>
            <AnimatePresence>
              {hasProductTag && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <div>
                    <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
                      Product Name
                    </Label>
                    <Input
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. Cotton Kurta"
                      className="bg-gray-700 border-gray-600 text-white"
                      data-ocid="reels.upload.product_name.input"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
                      Price (₹)
                    </Label>
                    <Input
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      type="number"
                      placeholder="499"
                      className="bg-gray-700 border-gray-600 text-white"
                      data-ocid="reels.upload.product_price.input"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Button
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl py-5"
            data-ocid="reels.upload.submit_button"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              "Submit for Approval"
            )}
          </Button>
          <p className="text-xs text-gray-600 text-center">
            Reels require admin approval before publishing.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ReelsPage() {
  const { actor } = useActor();
  const [reels, setReels] = useState<ReelWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [activeProduct, setActiveProduct] = useState<{
    tag: ProductTag;
  } | null>(null);
  const [commentReel, setCommentReel] = useState<ReelWithMeta | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadReels = useCallback(async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const list = await (actor as unknown as ExtendedActor).getApprovedReels();
      if (list.length > 0) {
        setReels(
          list.map((r, i) => ({
            ...r,
            gradient: GRADIENT_OPTIONS[i % GRADIENT_OPTIONS.length],
            creator: `Creator ${i + 1}`,
          })),
        );
      } else {
        setReels(SAMPLE_REELS);
      }
    } catch {
      setReels(SAMPLE_REELS);
    } finally {
      setLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    void loadReels();
  }, [loadReels]);

  const handleLike = async (reel: ReelWithMeta) => {
    const key = reel.id.toString();
    if (reel.id < 0 || !actor) {
      setLikedIds((prev) => {
        const next = new Set(prev);
        next.has(key) ? next.delete(key) : next.add(key);
        return next;
      });
      return;
    }
    try {
      const liked = await (actor as unknown as ExtendedActor).likeReel(reel.id);
      setLikedIds((prev) => {
        const next = new Set(prev);
        liked ? next.add(key) : next.delete(key);
        return next;
      });
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="h-full bg-gray-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar relative"
      >
        {reels.map((reel, idx) => {
          const key = reel.id.toString();
          const isLiked = likedIds.has(key);
          const productTag = Array.isArray(reel.productTag)
            ? (reel.productTag[0] ?? null)
            : reel.productTag;

          return (
            <div
              key={key}
              className={`h-full snap-start relative shrink-0 bg-gradient-to-b ${reel.gradient ?? "from-gray-900 to-gray-950"} flex flex-col`}
              data-ocid={`reels.item.${idx + 1}`}
            >
              {/* Play indicator */}
              <div className="flex-1 flex items-center justify-center">
                <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center">
                  <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1.5" />
                </div>
              </div>

              {/* Product Tag overlay */}
              {productTag && (
                <div className="absolute bottom-24 left-4 right-20">
                  <button
                    type="button"
                    onClick={() => setActiveProduct({ tag: productTag })}
                    className="flex items-center gap-2.5 bg-black/70 backdrop-blur-sm rounded-2xl px-3.5 py-2.5 border border-white/10 w-full text-left"
                    data-ocid={`reels.product_tag.button.${idx + 1}`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                      <ShoppingBag className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold truncate">
                        {productTag.productName}
                      </p>
                      <p className="text-amber-400 text-xs font-bold">
                        ₹{Number(productTag.productPrice)}
                      </p>
                    </div>
                    <span className="text-xs text-amber-400 font-bold flex-shrink-0">
                      Buy Now
                    </span>
                  </button>
                </div>
              )}

              {/* User info */}
              <div className="absolute bottom-6 left-4 right-16">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-xs">
                      {(reel.creator ?? reel.title).charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">
                      {reel.creator ?? "Creator"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ml-2 border border-white/70 text-white text-xs px-3 py-0.5 rounded-full font-bold"
                    data-ocid={`reels.follow.button.${idx + 1}`}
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
                  onClick={() => void handleLike(reel)}
                  data-ocid={`reels.like.button.${idx + 1}`}
                >
                  <Heart
                    className={`w-7 h-7 transition-colors ${isLiked ? "text-red-500 fill-red-500" : "text-white"}`}
                  />
                  <span className="text-white text-xs font-medium">
                    {Number(reel.likesCount) + (isLiked ? 1 : 0)}
                  </span>
                </button>
                <button
                  type="button"
                  className="flex flex-col items-center gap-0.5"
                  onClick={() => setCommentReel(reel)}
                  data-ocid={`reels.comment.button.${idx + 1}`}
                >
                  <MessageCircle className="w-7 h-7 text-white" />
                  <span className="text-white text-xs font-medium">
                    {Number(reel.commentsCount)}
                  </span>
                </button>
                <button
                  type="button"
                  className="flex flex-col items-center gap-0.5"
                  onClick={() => toast.info("Share link copied!")}
                  data-ocid={`reels.share.button.${idx + 1}`}
                >
                  <Share2 className="w-7 h-7 text-white" />
                  <span className="text-white text-xs font-medium">Share</span>
                </button>
              </div>

              {/* Overlays */}
              <AnimatePresence>
                {activeProduct && (
                  <ProductSheet
                    tag={activeProduct.tag}
                    onClose={() => setActiveProduct(null)}
                  />
                )}
              </AnimatePresence>
              <AnimatePresence>
                {commentReel?.id === reel.id && (
                  <CommentSheet
                    reel={reel}
                    onClose={() => setCommentReel(null)}
                    actor={actor}
                  />
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Upload FAB */}
      <button
        type="button"
        onClick={() => setShowUpload(true)}
        className="absolute top-16 right-4 z-20 w-10 h-10 bg-amber-500 hover:bg-amber-600 rounded-full flex items-center justify-center shadow-lg"
        data-ocid="reels.upload.open_modal_button"
      >
        <Plus className="w-5 h-5 text-white" />
      </button>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal onClose={() => setShowUpload(false)} actor={actor} />
        )}
      </AnimatePresence>
    </>
  );
}
