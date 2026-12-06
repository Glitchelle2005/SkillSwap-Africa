import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, MessageSquare, Send, Star, Users } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { messagingApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { LinkifiedText } from '../components/LinkifiedText';
import { AppLayout } from '../components/Navbar';
import { ReviewModal } from '../components/ReviewModal';
import { CardSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConversationSummary } from '../types';

export function InboxPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramConvId = Number(searchParams.get('conversation')) || null;
  const [selectedId, setSelectedId] = useState<number | null>(paramConvId);
  const [draft, setDraft] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const {
    data: conversations = [],
    isLoading: listLoading,
    isError: listError,
    error: listErrObj,
  } = useQuery({
    queryKey: ['conversations'],
    queryFn: messagingApi.listConversations,
    refetchInterval: 5000, // 5-second polling per spec
  });

  useEffect(() => {
    if (paramConvId) {
      setSelectedId(paramConvId);
    } else if (!selectedId && conversations.length > 0 && window.innerWidth >= 1024) {
      setSelectedId(conversations[0].id);
    }
  }, [paramConvId, conversations, selectedId]);

  const {
    data: thread,
    isLoading: threadLoading,
    isError: threadError,
    error: threadErrObj,
  } = useQuery({
    queryKey: ['conversation-thread', selectedId],
    queryFn: async () => {
      const data = await messagingApi.getThread(selectedId!);
      void queryClient.invalidateQueries({ queryKey: ['unread-counts'] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      return data;
    },
    enabled: Boolean(selectedId),
    refetchInterval: 5000, // 5-second polling per spec
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread?.messages.length, selectedId]);

  const sendMutation = useMutation({
    mutationFn: (body: string) => messagingApi.sendMessage(selectedId!, body),
    onSuccess: () => {
      setDraft('');
      void queryClient.invalidateQueries({ queryKey: ['conversation-thread', selectedId] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Failed to send message'), 'error');
    },
  });

  const handleSelect = (convId: number) => {
    setSelectedId(convId);
    setSearchParams({ conversation: String(convId) }, { replace: true });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !draft.trim()) return;
    sendMutation.mutate(draft.trim());
  };

  const getConversationDisplay = (conv: ConversationSummary) => {
    if (conv.kind === 'group' && conv.group) {
      return {
        title: conv.group.name,
        subtitle: `${conv.participants.length} members`,
        peerHandle: null,
        avatarUrl: null,
      };
    }
    const peer = conv.participants.find((p) => p.id !== user?.id) ?? conv.participants[0];
    return {
      title: peer ? `@${peer.handle}` : '1-to-1 Swap',
      subtitle: '1-to-1 Skill Swap',
      peerHandle: peer?.handle ?? null,
      avatarUrl: peer?.avatar_url ?? null,
    };
  };

  const activeConv = thread?.conversation ?? conversations.find((c) => c.id === selectedId) ?? null;
  const activeDisplay = activeConv ? getConversationDisplay(activeConv) : null;

  return (
    <AppLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">In-System Inbox</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Safe @handle messaging for accepted 1-to-1 swaps and study groups (refreshes every 5s).
          </p>
        </div>

        {listLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <div className="lg:col-span-2">
              <CardSkeleton />
            </div>
          </div>
        ) : listError ? (
          <EmptyState
            icon={MessageSquare}
            title="Could not load inbox"
            description={extractErrorMessage(listErrObj, 'Failed to fetch conversations.')}
          />
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No active conversations yet"
            description="Accept a swap request or join a peer study group to start messaging inside SkillSwap Africa."
            actionLabel="Find Peer Matches"
            actionTo="/matches"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
            {/* Conversation Sidebar */}
            <aside
              aria-label="Conversations"
              className={`lg:col-span-4 card overflow-hidden flex flex-col ${
                selectedId ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500">
                Threads ({conversations.length})
              </div>
              <div className="divide-y divide-slate-100 overflow-y-auto flex-1 max-h-[600px]">
                {conversations.map((conv) => {
                  const display = getConversationDisplay(conv);
                  const isActive = conv.id === selectedId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelect(conv.id)}
                      className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                        isActive ? 'bg-primary-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      {conv.kind === 'group' ? (
                        <div className="h-10 w-10 rounded-full bg-secondary-100 text-secondary-800 border border-secondary-200 inline-flex items-center justify-center shrink-0">
                          <Users className="h-5 w-5" aria-hidden="true" />
                        </div>
                      ) : (
                        <Avatar
                          handle={display.peerHandle || 'peer'}
                          avatarUrl={display.avatarUrl}
                          size="md"
                        />
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-slate-900 truncate">
                            {display.title}
                          </span>
                          {conv.unread_count > 0 && (
                            <span
                              aria-label={`${conv.unread_count} unread messages`}
                              className="inline-flex items-center justify-center rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-bold text-white shrink-0"
                            >
                              {conv.unread_count}
                            </span>
                          )}
                        </div>
                        {conv.last_message ? (
                          <p
                            className={`text-xs truncate ${
                              conv.unread_count > 0
                                ? 'font-bold text-slate-900'
                                : 'text-slate-500'
                            }`}
                          >
                            @{conv.last_message.sender_handle}: {conv.last_message.body}
                          </p>
                        ) : (
                          <p className="text-xs italic text-slate-400">
                            No messages yet — say hello!
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Active Thread Pane */}
            <section
              aria-label="Message thread"
              className={`lg:col-span-8 card flex flex-col overflow-hidden ${
                selectedId ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {!selectedId ? (
                <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-500">
                  Select a conversation on the left to start chatting.
                </div>
              ) : threadLoading && !thread ? (
                <div className="p-6">
                  <CardSkeleton />
                </div>
              ) : threadError ? (
                <div className="p-6">
                  <EmptyState
                    icon={MessageSquare}
                    title="Cannot open conversation"
                    description={extractErrorMessage(
                      threadErrObj,
                      'You may not have access to this thread.',
                    )}
                  />
                </div>
              ) : activeConv && activeDisplay ? (
                <>
                  {/* Thread Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-white">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Back to conversation list"
                        onClick={() => {
                          setSelectedId(null);
                          setSearchParams({}, { replace: true });
                        }}
                        className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </button>

                      {activeConv.kind === 'group' ? (
                        <div className="h-10 w-10 rounded-full bg-secondary-100 text-secondary-800 border border-secondary-200 inline-flex items-center justify-center">
                          <Users className="h-5 w-5" aria-hidden="true" />
                        </div>
                      ) : (
                        <Avatar
                          handle={activeDisplay.peerHandle || 'peer'}
                          avatarUrl={activeDisplay.avatarUrl}
                          size="md"
                        />
                      )}

                      <div>
                        {activeDisplay.peerHandle ? (
                          <Link
                            to={`/u/${activeDisplay.peerHandle}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-primary-700"
                          >
                            {activeDisplay.title}
                          </Link>
                        ) : activeConv.group ? (
                          <Link
                            to={`/groups/${activeConv.group.id}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-primary-700"
                          >
                            {activeDisplay.title}
                          </Link>
                        ) : (
                          <p className="text-sm font-extrabold text-slate-900">
                            {activeDisplay.title}
                          </p>
                        )}
                        <p className="text-xs text-slate-500">{activeDisplay.subtitle}</p>
                      </div>
                    </div>

                    {activeConv.kind === 'swap' && activeConv.swap_request_id && (
                      <div>
                        {activeConv.has_reviewed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary-50 border border-secondary-200 px-3 py-1 text-xs font-bold text-secondary-800">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Swap Reviewed
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReviewOpen(true)}
                            className="btn-outline py-1.5 px-3 text-xs"
                          >
                            <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                            Leave Review
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Messages Stream */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[440px] bg-slate-50/50">
                    {(thread?.messages ?? []).length === 0 ? (
                      <p className="text-center text-xs text-slate-500 py-10">
                        No messages yet. Share a greeting or paste a learning resource URL!
                      </p>
                    ) : (
                      (thread?.messages ?? []).map((msg) => {
                        const isMine = msg.sender_id === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex items-end gap-2.5 ${
                              isMine ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {!isMine && (
                              <Avatar
                                handle={msg.sender_handle}
                                avatarUrl={msg.sender_avatar_url}
                                size="sm"
                              />
                            )}
                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                                isMine
                                  ? 'bg-primary-600 text-white rounded-br-sm'
                                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                              }`}
                            >
                              {!isMine && activeConv.kind === 'group' && (
                                <p className="text-[11px] font-bold text-secondary-700 mb-0.5">
                                  @{msg.sender_handle}
                                </p>
                              )}
                              <p className="whitespace-pre-wrap break-words">
                                <LinkifiedText
                                  text={msg.body}
                                  linkClassName={
                                    isMine
                                      ? 'underline font-semibold text-amber-100 hover:text-white'
                                      : 'underline font-semibold text-primary-700 hover:text-primary-800'
                                  }
                                />
                              </p>
                              <p
                                className={`text-[10px] mt-1 ${
                                  isMine ? 'text-primary-100' : 'text-slate-400'
                                }`}
                              >
                                {new Date(msg.created_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Composer */}
                  <form
                    onSubmit={handleSend}
                    className="border-t border-slate-200 bg-white p-3.5 flex items-center gap-2.5"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={2000}
                      placeholder="Write a message or paste a resource link (https://...)..."
                      aria-label="Message body"
                      className="input-field flex-1"
                    />
                    <button
                      type="submit"
                      disabled={sendMutation.isPending || !draft.trim()}
                      className="btn-primary px-4 py-2.5 shrink-0"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">
                        {sendMutation.isPending ? 'Sending...' : 'Send'}
                      </span>
                    </button>
                  </form>
                </>
              ) : null}
            </section>
          </div>
        )}
      </div>

      {activeConv && activeConv.swap_request_id && activeDisplay?.peerHandle && (
        <ReviewModal
          open={reviewOpen}
          swapRequestId={activeConv.swap_request_id}
          peerHandle={activeDisplay.peerHandle}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </AppLayout>
  );
}
