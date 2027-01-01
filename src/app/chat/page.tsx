"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Globe,
  Lock,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS } from "@/lib/rbac";
import { cn } from "@/lib/utils";

type ActiveChannel =
  | { type: "global" }
  | { type: "private"; peerId: string };

export default function ChatPage() {
  const {
    currentUser,
    employees,
    chatMessages,
    sendChatMessage,
    deleteChatMessage,
  } = usePortal();

  const messages = chatMessages || [];
  const peers = useMemo(
    () =>
      employees.filter(
        (e) => e.id !== currentUser.id && e.status !== "Inactive"
      ),
    [employees, currentUser.id]
  );

  const [channel, setChannel] = useState<ActiveChannel>({ type: "global" });
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  // If currentUser changes to match the selected peer, fall back to global
  useEffect(() => {
    if (channel.type === "private" && channel.peerId === currentUser.id) {
      setChannel({ type: "global" });
    }
  }, [channel, currentUser.id]);

  const activeMessages = useMemo(() => {
    if (channel.type === "global") {
      return messages.filter((m) => m.channelType === "global");
    }
    return messages.filter(
      (m) =>
        m.channelType === "private" &&
        ((m.senderId === currentUser.id && m.recipientId === channel.peerId) ||
          (m.senderId === channel.peerId && m.recipientId === currentUser.id))
    );
  }, [messages, channel, currentUser.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, channel]);

  const activePeer =
    channel.type === "private"
      ? employees.find((e) => e.id === channel.peerId)
      : null;

  const globalCount = messages.filter((m) => m.channelType === "global").length;

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage({
      channelType: channel.type,
      recipientId: channel.type === "private" ? channel.peerId : undefined,
      body: draft,
    });
    setDraft("");
  };

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Team Communication"
        title="Chat"
        description="Two channels: Global Chat for company-wide updates, and Private Chat for direct 1-on-1 conversations visible only to you and the recipient."
      />

      <div className="nvd-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left Sidebar: Global + Private Conversations */}
        <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-borderbrown bg-espresso-dark flex flex-col">
          {/* Global Section */}
          <div className="p-4 border-b border-borderbrown-subtle">
            <div className="px-2 mb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream-dim">
              Global Channel
            </div>
            <button
              type="button"
              onClick={() => setChannel({ type: "global" })}
              className={cn(
                "w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all border",
                channel.type === "global"
                  ? "bg-caramel-muted border-caramel/35 text-caramel-light"
                  : "border-transparent text-cream-muted hover:bg-mocha hover:text-cream"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-caramel/35 bg-caramel-muted text-caramel-light">
                  <Globe className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-cream truncate">
                    # global
                  </div>
                  <div className="text-[11px] text-cream-dim truncate">
                    All team members
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-mono text-cream-dim">
                {globalCount}
              </span>
            </button>
          </div>

          {/* Private Section */}
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream-dim">
                Private Chats
              </span>
              <Lock className="h-3 w-3 text-cream-dim" />
            </div>
            <div className="space-y-1">
              {peers.map((peer) => {
                const threadMsgs = messages.filter(
                  (m) =>
                    m.channelType === "private" &&
                    ((m.senderId === currentUser.id && m.recipientId === peer.id) ||
                      (m.senderId === peer.id && m.recipientId === currentUser.id))
                );
                const lastMsg = threadMsgs[threadMsgs.length - 1];
                const active =
                  channel.type === "private" && channel.peerId === peer.id;

                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() =>
                      setChannel({ type: "private", peerId: peer.id })
                    }
                    className={cn(
                      "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all border",
                      active
                        ? "bg-caramel-muted border-caramel/35 text-caramel-light"
                        : "border-transparent text-cream-muted hover:bg-mocha hover:text-cream"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-caramel/40 bg-mocha text-xs font-semibold text-caramel-light">
                      {peer.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-cream truncate">
                          {peer.name}
                        </span>
                        {lastMsg && (
                          <span className="text-[10px] font-mono text-cream-dim shrink-0">
                            {lastMsg.timestamp}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-cream-dim truncate">
                        {lastMsg ? lastMsg.body : ROLE_LABELS[peer.role]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Main Conversation Pane */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col bg-mocha/60 min-h-[460px]">
          {/* Active Channel Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-borderbrown bg-mocha">
            <div className="flex items-center gap-3 min-w-0">
              {channel.type === "global" ? (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg text-cream leading-tight">
                      # global
                    </h2>
                    <p className="text-xs text-cream-dim">
                      Company-wide channel · Visible to all active team members
                    </p>
                  </div>
                </>
              ) : activePeer ? (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-caramel/40 bg-caramel-muted text-sm font-semibold text-caramel-light">
                    {activePeer.avatarInitials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-lg text-cream leading-tight">
                        {activePeer.name}
                      </h2>
                      <RoleBadge role={activePeer.role} />
                    </div>
                    <p className="text-xs text-cream-dim">
                      Private conversation · Only you and {activePeer.name} can read this
                    </p>
                  </div>
                </>
              ) : null}
            </div>

            <StatusBadge tone={channel.type === "global" ? "caramel" : "info"}>
              {channel.type === "global" ? (
                <>
                  <Globe className="h-3 w-3" /> Global
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" /> Private
                </>
              )}
            </StatusBadge>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 max-h-[440px]">
            {activeMessages.length === 0 ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center space-y-2">
                <MessageSquare className="h-8 w-8 text-cream-dim" />
                <div className="font-serif text-lg text-cream">No messages yet</div>
                <p className="text-xs text-cream-muted max-w-xs">
                  {channel.type === "global"
                    ? "Start the company-wide conversation below."
                    : `Say hello to ${activePeer?.name || "your teammate"} privately.`}
                </p>
              </div>
            ) : (
              activeMessages.map((msg) => {
                const isOwn = msg.senderId === currentUser.id;
                const canDelete =
                  isOwn ||
                  (currentUser.role === "founder" &&
                    msg.channelType === "global");
                const senderEmp = employees.find((e) => e.id === msg.senderId);

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "group flex items-end gap-3",
                      isOwn ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isOwn && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-borderbrown bg-espresso-dark text-[11px] font-semibold text-caramel-light">
                        {senderEmp?.avatarInitials ||
                          msg.senderName.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div
                      className={cn(
                        "max-w-[78%] sm:max-w-[68%] rounded-2xl px-4 py-3 border space-y-1",
                        isOwn
                          ? "bg-caramel-muted border-caramel/40 text-cream rounded-br-sm"
                          : "bg-espresso-dark border-borderbrown text-cream rounded-bl-sm"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 text-[11px]">
                        <span className="font-medium text-caramel-light">
                          {isOwn ? "You" : msg.senderName}
                          {!isOwn && (
                            <span className="ml-1.5 text-cream-dim font-normal">
                              · {ROLE_LABELS[msg.senderRole]}
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-[10px] text-cream-dim">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.body}
                      </p>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteChatMessage(msg.id)}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-cream-dim hover:text-[#ea9a92] hover:bg-espresso-dark transition-all"
                        title="Delete message"
                        aria-label="Delete message"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="border-t border-borderbrown bg-espresso-dark px-4 py-3.5 sm:px-6 flex items-end gap-3"
          >
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              placeholder={
                channel.type === "global"
                  ? "Message #global (all team members)..."
                  : `Send a private message to ${activePeer?.name || "teammate"}...`
              }
              className="nvd-input resize-none min-h-[44px] max-h-32 py-2.5"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="nvd-btn-primary h-[44px] px-5 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </PortalShell>
  );
}
