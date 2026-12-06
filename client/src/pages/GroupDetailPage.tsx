import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Crown,
  LogOut,
  MessageSquare,
  Send,
  UserMinus,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { groupsApi, messagingApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { LinkifiedText } from '../components/LinkifiedText';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { GroupMemberItem } from '../types';

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const groupId = Number(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState('');
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<GroupMemberItem | null>(null);

  const {
    data: group,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['group-detail', groupId],
    queryFn: () => groupsApi.getById(groupId),
    enabled: Number.isFinite(groupId) && groupId > 0,
  });

  const { data: thread } = useQuery({
    queryKey: ['conversation-thread', group?.conversation_id],
    queryFn: () => messagingApi.getThread(group!.conversation_id!),
    enabled: Boolean(group?.is_member && group?.conversation_id),
    refetchInterval: 5000,
  });

  const refreshGroupData = () => {
    void queryClient.invalidateQueries({ queryKey: ['group-detail', groupId] });
    void queryClient.invalidateQueries({ queryKey: ['groups'] });
    void queryClient.invalidateQueries({ queryKey: ['conversations'] });
  };

  const joinMutation = useMutation({
    mutationFn: () => groupsApi.join(groupId),
    onSuccess: () => {
      refreshGroupData();
      showToast('You joined the group and can now post in the discussion!', 'success');
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not join group'), 'error'),
  });

  const leaveMutation = useMutation({
    mutationFn: () => groupsApi.leave(groupId),
    onSuccess: () => {
      setConfirmLeave(false);
      refreshGroupData();
      showToast('You left the group', 'info');
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not leave group'), 'error'),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (targetUserId: number) => groupsApi.removeMember(groupId, targetUserId),
    onSuccess: () => {
      setMemberToRemove(null);
      refreshGroupData();
      showToast('Member removed from group', 'info');
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not remove member'), 'error'),
  });

  const postMessageMutation = useMutation({
    mutationFn: (body: string) => messagingApi.sendMessage(group!.conversation_id!, body),
    onSuccess: () => {
      setDraft('');
      void queryClient.invalidateQueries({
        queryKey: ['conversation-thread', group?.conversation_id],
      });
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not post message'), 'error'),
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !group?.conversation_id) return;
    postMessageMutation.mutate(draft.trim());
  };

  const isCreator = Boolean(user && group && group.created_by === user.id);

  return (
    <AppLayout>
      {isLoading ? (
        <div className="space-y-6 max-w-5xl mx-auto">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : isError || !group ? (
        <div className="max-w-xl mx-auto py-8">
          <EmptyState
            icon={Users}
            title="Group not found"
            description={extractErrorMessage(error, 'This group does not exist.')}
            actionLabel="Back to Groups"
            actionTo="/groups"
          />
        </div>
      ) : (
        <div className="max-w-5xl mx-auto space-y-6">
          <Link
            to="/groups"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Groups
          </Link>

          {/* Group Header */}
          <section className="card p-6 sm:p-8 flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-900">{group.name}</h1>
                <span className="rounded-full bg-secondary-50 border border-secondary-200 px-3 py-0.5 text-xs font-bold text-secondary-800">
                  {group.member_count} {group.member_count === 1 ? 'member' : 'members'}
                </span>
              </div>
              {group.description && (
                <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                  {group.description}
                </p>
              )}
              <p className="text-xs text-slate-400">
                Created by{' '}
                <Link to={`/u/${group.creator_handle}`} className="font-semibold hover:underline">
                  @{group.creator_handle}
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {group.is_member ? (
                <>
                  {group.conversation_id && (
                    <Link
                      to={`/inbox?conversation=${group.conversation_id}`}
                      className="btn-outline text-xs py-2 px-3.5"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Open in Inbox
                    </Link>
                  )}
                  {!isCreator && (
                    <button
                      type="button"
                      onClick={() => setConfirmLeave(true)}
                      className="btn-outline text-xs py-2 px-3.5 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Leave Group
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  disabled={joinMutation.isPending}
                  onClick={() => joinMutation.mutate()}
                  className="btn-primary text-xs py-2.5 px-5"
                >
                  {joinMutation.isPending ? 'Joining...' : 'Join Group'}
                </button>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Group Discussion Thread (8 cols) */}
            <section className="lg:col-span-8 card flex flex-col overflow-hidden min-h-[460px]">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary-600" aria-hidden="true" />
                  Group Discussion &amp; Feedback
                </h2>
                {group.is_member && (
                  <span className="text-[11px] text-slate-400">Refreshes every 5s</span>
                )}
              </div>

              {!group.is_member ? (
                <div className="flex-1 flex items-center justify-center p-8">
                  <EmptyState
                    icon={MessageSquare}
                    title="Members-only discussion"
                    description="Join this group to read messages, share resource links, and participate in peer feedback."
                    actionLabel="Join Group"
                    onAction={() => joinMutation.mutate()}
                  />
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[380px] bg-slate-50/50">
                    {(thread?.messages ?? []).length === 0 ? (
                      <p className="text-center text-xs text-slate-500 py-10">
                        No messages yet—introduce yourself or share what you are working on!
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
                              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                isMine
                                  ? 'bg-primary-600 text-white rounded-br-sm'
                                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                              }`}
                            >
                              {!isMine && (
                                <Link
                                  to={`/u/${msg.sender_handle}`}
                                  className="block text-[11px] font-bold text-secondary-700 hover:underline mb-0.5"
                                >
                                  @{msg.sender_handle}
                                </Link>
                              )}
                              <p className="whitespace-pre-wrap break-words">
                                <LinkifiedText
                                  text={msg.body}
                                  linkClassName={
                                    isMine
                                      ? 'underline font-semibold text-amber-100'
                                      : 'underline font-semibold text-primary-700'
                                  }
                                />
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={handleSend}
                    className="border-t border-slate-200 bg-white p-3.5 flex items-center gap-2.5"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={2000}
                      placeholder="Share feedback, ask a question, or paste a link..."
                      aria-label="Group message"
                      className="input-field flex-1"
                    />
                    <button
                      type="submit"
                      disabled={postMessageMutation.isPending || !draft.trim()}
                      className="btn-primary px-4 py-2.5"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send
                    </button>
                  </form>
                </>
              )}
            </section>

            {/* Member List (4 cols) */}
            <aside className="lg:col-span-4 card p-5 space-y-4 self-start">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
                Members ({group.members.length})
              </h2>
              <ul className="divide-y divide-slate-100">
                {group.members.map((member) => {
                  const memberIsCreator = member.id === group.created_by;
                  return (
                    <li
                      key={member.id}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <Link
                        to={`/u/${member.handle}`}
                        className="flex items-center gap-2.5 min-w-0 hover:underline"
                      >
                        <Avatar
                          handle={member.handle}
                          avatarUrl={member.avatar_url}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate flex items-center gap-1">
                            @{member.handle}
                            {memberIsCreator && (
                              <Crown
                                className="h-3.5 w-3.5 text-amber-500 shrink-0"
                                aria-label="Group creator"
                              />
                            )}
                          </p>
                          {member.experience_level && (
                            <p className="text-[11px] text-slate-500 capitalize">
                              {member.experience_level}
                            </p>
                          )}
                        </div>
                      </Link>

                      {isCreator && !memberIsCreator && (
                        <button
                          type="button"
                          aria-label={`Remove @${member.handle} from group`}
                          onClick={() => setMemberToRemove(member)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <UserMinus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmLeave}
        title="Leave this group?"
        description="You will be removed from the member list and group discussion until you rejoin."
        confirmLabel="Leave group"
        danger
        isPending={leaveMutation.isPending}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => leaveMutation.mutate()}
      />

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove group member?"
        description={`Remove @${memberToRemove?.handle} from this group and its conversation?`}
        confirmLabel="Remove member"
        danger
        isPending={removeMemberMutation.isPending}
        onCancel={() => setMemberToRemove(null)}
        onConfirm={() => {
          if (memberToRemove) removeMemberMutation.mutate(memberToRemove.id);
        }}
      />
    </AppLayout>
  );
}
