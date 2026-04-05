import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { loadConfig } from "@/config";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import type { Page } from "@/types";
import { StorageClient } from "@/utils/StorageClient";
import { HttpAgent } from "@icp-sdk/core/agent";
import type { Principal } from "@icp-sdk/core/principal";
import { Principal as PrincipalClass } from "@icp-sdk/core/principal";
import {
  ArrowLeft,
  Image,
  MessageCircle,
  Mic,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface ChatMessage {
  id: bigint;
  senderId: { toString(): string };
  recipientId: { toString(): string };
  text: string;
  imageUrl: string;
  voiceUrl: string;
  timestamp: bigint;
  isRead: boolean;
  isDeleted: boolean;
}

interface ConversationSummary {
  otherUserId: { toString(): string };
  otherUserName: string;
  lastMessage: string;
  lastMessageTime: bigint;
  unreadCount: bigint;
}

type ExtendedActor = {
  sendChatMessage(
    recipientId: Principal,
    text: string,
    imageUrl: string,
    voiceUrl: string,
  ): Promise<bigint>;
  getConversation(otherUserId: Principal): Promise<Array<ChatMessage>>;
  getConversationList(): Promise<Array<ConversationSummary>>;
  markConversationRead(otherUserId: Principal): Promise<void>;
  deleteChatMessage(messageId: bigint): Promise<void>;
};

function formatTimestamp(nanoTs: bigint): string {
  const ms = Number(nanoTs) / 1_000_000;
  const now = Date.now();
  const diffMs = now - ms;
  const diffDays = Math.floor(diffMs / 86_400_000);
  const date = new Date(ms);

  if (diffDays === 0) {
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) {
    return date.toLocaleDateString("en-IN", { weekday: "short" });
  }
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface ChatPageProps {
  setActivePage: (page: Page) => void;
  initialRecipient?: Principal | null;
  onClearRecipient?: () => void;
}

export default function ChatPage({
  setActivePage,
  initialRecipient,
  onClearRecipient,
}: ChatPageProps) {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const myPrincipal = identity?.getPrincipal().toString() ?? "";

  const [view, setView] = useState<"list" | "thread">("list");
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [convoLoading, setConvoLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{
    id: Principal;
    name: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [newChatInput, setNewChatInput] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Upload helper — uploads a File/Blob and returns URL
  const uploadMedia = useCallback(
    async (file: File | Blob): Promise<string> => {
      const config = await loadConfig();
      const agentOptions = identity ? { identity } : {};
      const agent = new HttpAgent({
        host: config.backend_host,
        ...agentOptions,
      });
      const storageClient = new StorageClient(
        config.bucket_name,
        config.storage_gateway_url,
        config.backend_canister_id,
        config.project_id,
        agent,
      );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { hash } = await storageClient.putFile(bytes);
      return storageClient.getDirectURL(hash);
    },
    [identity],
  );

  // Load conversation list
  const loadConversations = useCallback(async () => {
    if (!actor) return;
    setConvoLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).getConversationList();
      setConversations(list);
    } catch {
      // silently fail poll
    } finally {
      setConvoLoading(false);
    }
  }, [actor]);

  // Load messages for a thread
  const loadMessages = useCallback(
    async (userId: Principal) => {
      if (!actor) return;
      try {
        const msgs = await (actor as unknown as ExtendedActor).getConversation(
          userId,
        );
        setMessages(msgs.filter((m) => !m.isDeleted));
      } catch {
        // ignore
      }
    },
    [actor],
  );

  // Send message
  const handleSend = useCallback(
    async (imageUrl = "", voiceUrl = "") => {
      if (!actor || !selectedUser) return;
      const text = messageText.trim();
      if (!text && !imageUrl && !voiceUrl) return;
      setSending(true);
      try {
        await (actor as unknown as ExtendedActor).sendChatMessage(
          selectedUser.id,
          text,
          imageUrl,
          voiceUrl,
        );
        setMessageText("");
        await loadMessages(selectedUser.id);
      } catch (_err) {
        toast.error("Failed to send message");
      } finally {
        setSending(false);
      }
    },
    [actor, selectedUser, messageText, loadMessages],
  );

  // Open a thread
  const openThread = useCallback(
    async (userId: Principal, userName: string) => {
      setSelectedUser({ id: userId, name: userName });
      setView("thread");
      setMessagesLoading(true);
      try {
        await (actor as unknown as ExtendedActor).markConversationRead(userId);
        const msgs = await (actor as unknown as ExtendedActor).getConversation(
          userId,
        );
        setMessages(msgs.filter((m) => !m.isDeleted));
      } catch {
        toast.error("Failed to load messages");
      } finally {
        setMessagesLoading(false);
      }
    },
    [actor],
  );

  // Handle initial recipient
  useEffect(() => {
    if (initialRecipient && actor) {
      const userName = `${initialRecipient.toString().slice(0, 8)}...`;
      void openThread(initialRecipient, userName);
      onClearRecipient?.();
    }
  }, [initialRecipient, actor, openThread, onClearRecipient]);

  // Initial load
  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  // Auto-scroll to bottom when messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: messages triggers scroll on update
  useEffect(() => {
    if (view === "thread") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, view]);

  // Poll for new messages in thread
  useEffect(() => {
    if (view === "thread" && selectedUser) {
      pollRef.current = setInterval(() => {
        void loadMessages(selectedUser.id);
      }, 5000);
    } else {
      if (pollRef.current) clearInterval(pollRef.current);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [view, selectedUser, loadMessages]);

  const handleBack = () => {
    setView("list");
    setSelectedUser(null);
    setMessages([]);
    void loadConversations();
  };

  const handleImageAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadMedia(file);
      await handleSend(url, "");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mr.start();
      setRecording(true);
    } catch {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = async () => {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    setRecording(false);
    return new Promise<void>((resolve) => {
      mr.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        for (const track of mr.stream.getTracks()) {
          track.stop();
        }
        setUploading(true);
        try {
          const file = new File([blob], "voice.webm", { type: "audio/webm" });
          const url = await uploadMedia(file);
          await handleSend("", url);
        } catch {
          toast.error("Failed to upload voice message");
        } finally {
          setUploading(false);
        }
        resolve();
      };
      mr.stop();
    });
  };

  const handleDeleteMessage = async (id: bigint) => {
    if (!actor) return;
    try {
      await (actor as unknown as ExtendedActor).deleteChatMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setDeleteTarget(null);
      toast.success("Message deleted");
    } catch {
      toast.error("Failed to delete message");
    }
  };

  const handleNewChat = () => {
    const trimmed = newChatInput.trim();
    if (!trimmed) {
      toast.error("Enter a Principal ID");
      return;
    }
    try {
      const principal = PrincipalClass.fromText(trimmed);
      setNewChatOpen(false);
      setNewChatInput("");
      void openThread(
        principal as unknown as Principal,
        `${trimmed.slice(0, 12)}...`,
      );
    } catch {
      toast.error("Invalid Principal ID format");
    }
  };

  const totalUnread = conversations.reduce(
    (sum, c) => sum + Number(c.unreadCount),
    0,
  );

  // ─── Conversation List View ───────────────────────────────────────────────
  if (view === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col h-full bg-gray-950"
        data-ocid="chat.list.panel"
      >
        {/* Header */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-800 bg-gray-950">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActivePage("home")}
                className="p-1.5 rounded-full hover:bg-gray-800 transition-colors"
                data-ocid="chat.back.button"
              >
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <h1 className="font-display font-bold text-xl text-white">
                Messages
              </h1>
              {totalUnread > 0 && (
                <Badge className="bg-amber-500 text-white text-xs px-1.5 py-0.5 min-w-[20px] h-5 flex items-center justify-center">
                  {totalUnread}
                </Badge>
              )}
            </div>
            <button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="flex items-center gap-1.5 bg-amber-500 text-white text-sm font-semibold px-3 py-1.5 rounded-full hover:bg-amber-600 transition-colors"
              data-ocid="chat.new_chat.button"
            >
              <MessageCircle className="w-4 h-4" />
              New Chat
            </button>
          </div>
        </div>

        {/* New Chat Input */}
        <AnimatePresence>
          {newChatOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-gray-900 border-b border-gray-800"
            >
              <div className="px-4 py-3 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter user Principal ID..."
                  value={newChatInput}
                  onChange={(e) => setNewChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNewChat()}
                  className="flex-1 bg-gray-800 text-white text-sm rounded-xl px-3 py-2 outline-none border border-gray-700 focus:border-amber-500 placeholder:text-gray-500 transition-colors"
                  data-ocid="chat.new_chat.input"
                />
                <Button
                  size="sm"
                  onClick={handleNewChat}
                  className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl"
                  data-ocid="chat.new_chat.submit_button"
                >
                  <Search className="w-4 h-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setNewChatOpen(false);
                    setNewChatInput("");
                  }}
                  className="p-1.5 rounded-full hover:bg-gray-700 transition-colors"
                  data-ocid="chat.new_chat.close_button"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {convoLoading ? (
            <div
              className="px-4 py-3 space-y-3"
              data-ocid="chat.list.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full bg-gray-800" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32 bg-gray-800" />
                    <Skeleton className="h-3 w-48 bg-gray-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-64 px-8 text-center"
              data-ocid="chat.list.empty_state"
            >
              <div className="w-16 h-16 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center mb-4">
                <MessageCircle className="w-8 h-8 text-gray-600" />
              </div>
              <p className="text-gray-400 font-semibold">
                No conversations yet
              </p>
              <p className="text-gray-600 text-sm mt-1">
                Start a chat to connect with others
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-800/50">
              {conversations.map((conv, index) => (
                <motion.button
                  key={conv.otherUserId.toString()}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  onClick={() =>
                    void openThread(
                      conv.otherUserId as unknown as Principal,
                      conv.otherUserName ||
                        `${conv.otherUserId.toString().slice(0, 12)}...`,
                    )
                  }
                  className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-900 transition-colors text-left"
                  data-ocid={`chat.conversation.item.${index + 1}`}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar className="w-12 h-12 border border-gray-700">
                      <AvatarFallback className="bg-gray-800 text-amber-400 font-bold text-sm">
                        {getInitials(conv.otherUserName || "U")}
                      </AvatarFallback>
                    </Avatar>
                    {Number(conv.unreadCount) > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-amber-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                        {Number(conv.unreadCount) > 9
                          ? "9+"
                          : Number(conv.unreadCount)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span
                        className={`font-semibold text-sm truncate ${
                          Number(conv.unreadCount) > 0
                            ? "text-white"
                            : "text-gray-300"
                        }`}
                      >
                        {conv.otherUserName ||
                          `${conv.otherUserId.toString().slice(0, 16)}...`}
                      </span>
                      <span className="text-[11px] text-gray-500 flex-shrink-0 ml-2">
                        {formatTimestamp(conv.lastMessageTime)}
                      </span>
                    </div>
                    <p
                      className={`text-xs truncate ${
                        Number(conv.unreadCount) > 0
                          ? "text-gray-300 font-medium"
                          : "text-gray-500"
                      }`}
                    >
                      {conv.lastMessage || "Start a conversation"}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // ─── Thread View ──────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col h-full bg-gray-950"
      data-ocid="chat.thread.panel"
    >
      {/* Thread Header */}
      <div className="px-4 py-3 border-b border-gray-800 bg-gray-900 flex items-center gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={handleBack}
          className="p-1.5 rounded-full hover:bg-gray-800 transition-colors"
          data-ocid="chat.thread.back.button"
        >
          <ArrowLeft className="w-5 h-5 text-gray-400" />
        </button>
        <Avatar className="w-9 h-9 border border-gray-700">
          <AvatarFallback className="bg-gray-800 text-amber-400 font-bold text-sm">
            {getInitials(selectedUser?.name || "U")}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">
            {selectedUser?.name || "Unknown User"}
          </p>
          <p className="text-gray-500 text-xs">Chat</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-4 py-3 space-y-2">
        {messagesLoading ? (
          <div className="space-y-3" data-ocid="chat.thread.loading_state">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
              >
                <Skeleton
                  className={`h-10 rounded-2xl bg-gray-800 ${i % 2 === 0 ? "w-40" : "w-56"}`}
                />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-40 text-center"
            data-ocid="chat.thread.empty_state"
          >
            <MessageCircle className="w-10 h-10 text-gray-700 mb-2" />
            <p className="text-gray-500 text-sm">No messages yet</p>
            <p className="text-gray-600 text-xs mt-1">
              Say hello to start the conversation
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = msg.senderId.toString() === myPrincipal;
            const isLast = index === messages.length - 1;
            return (
              <motion.div
                key={msg.id.toString()}
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.15 }}
                className={`flex flex-col ${
                  isMine ? "items-end" : "items-start"
                } ${isLast ? "mb-2" : ""}`}
                data-ocid={`chat.message.item.${index + 1}`}
              >
                <div
                  className={`max-w-[75%] group relative ${
                    isMine
                      ? "bg-amber-500 text-white rounded-2xl rounded-br-md"
                      : "bg-gray-800 text-white rounded-2xl rounded-bl-md"
                  } px-3.5 py-2.5`}
                  onContextMenu={(e) => {
                    if (isMine) {
                      e.preventDefault();
                      setDeleteTarget(msg.id);
                    }
                  }}
                >
                  {/* Image */}
                  {msg.imageUrl && (
                    <img
                      src={msg.imageUrl}
                      alt="attachment"
                      className="rounded-xl max-w-full mb-1.5 max-h-48 object-cover"
                    />
                  )}
                  {/* Voice */}
                  {msg.voiceUrl && (
                    <div className="mb-1.5">
                      {/* biome-ignore lint/a11y/useMediaCaption: voice messages from user recordings */}
                      <audio
                        controls
                        src={msg.voiceUrl}
                        className="max-w-full h-8"
                        style={{ minWidth: 180 }}
                      />
                    </div>
                  )}
                  {/* Text */}
                  {msg.text && (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>
                  )}

                  {/* Delete button (own messages) */}
                  {isMine && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-gray-900 border border-gray-700 rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hidden group-hover:flex"
                      data-ocid={`chat.message.delete_button.${index + 1}`}
                    >
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-gray-600 mt-0.5 px-1">
                  {formatTimestamp(msg.timestamp)}
                </span>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {deleteTarget !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center px-6"
            data-ocid="chat.delete.dialog"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-gray-900 rounded-2xl border border-gray-700 p-5 w-full max-w-sm"
            >
              <h3 className="text-white font-semibold mb-1">Delete message?</h3>
              <p className="text-gray-400 text-sm mb-4">
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                  onClick={() => setDeleteTarget(null)}
                  data-ocid="chat.delete.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  onClick={() =>
                    deleteTarget !== null &&
                    void handleDeleteMessage(deleteTarget)
                  }
                  data-ocid="chat.delete.confirm_button"
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar */}
      <div
        className="flex-shrink-0 border-t border-gray-800 bg-gray-900 px-3 py-2"
        data-ocid="chat.input.panel"
      >
        {uploading && (
          <div className="flex items-center gap-2 px-2 py-1.5 mb-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
            <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-amber-400 text-xs">Uploading...</span>
          </div>
        )}
        {recording && (
          <div
            className="flex items-center gap-2 px-2 py-1.5 mb-2 bg-red-500/10 rounded-xl border border-red-500/20"
            data-ocid="chat.recording.loading_state"
          >
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-400 text-xs font-medium">
              Recording... Release to send
            </span>
          </div>
        )}
        <div className="flex items-end gap-2">
          {/* Image attach */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending || uploading || recording}
            className="p-2 rounded-full hover:bg-gray-800 transition-colors text-gray-400 hover:text-amber-400 flex-shrink-0 mb-0.5"
            aria-label="Attach image"
            data-ocid="chat.image.upload_button"
          >
            <Image className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageAttach}
          />

          {/* Text input */}
          <Textarea
            ref={textareaRef}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder="Type a message..."
            disabled={sending || uploading || recording}
            rows={1}
            className="flex-1 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 rounded-2xl resize-none min-h-[40px] max-h-24 py-2 px-3 text-sm focus:border-amber-500 focus:ring-0 focus-visible:ring-0"
            data-ocid="chat.message.textarea"
          />

          {/* Voice record */}
          <button
            type="button"
            onPointerDown={() => void startRecording()}
            onPointerUp={() => void stopRecording()}
            onPointerLeave={() => {
              if (recording) void stopRecording();
            }}
            disabled={sending || uploading}
            className={`p-2 rounded-full transition-colors flex-shrink-0 mb-0.5 ${
              recording
                ? "bg-red-500 text-white"
                : "hover:bg-gray-800 text-gray-400 hover:text-amber-400"
            }`}
            aria-label="Hold to record voice"
            data-ocid="chat.voice.button"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Send */}
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={sending || uploading || recording || !messageText.trim()}
            className="p-2 rounded-full bg-amber-500 text-white flex-shrink-0 mb-0.5 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-600 transition-colors"
            aria-label="Send message"
            data-ocid="chat.send.button"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
