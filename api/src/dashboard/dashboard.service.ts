import { NotFoundError } from '../common/errors';
import { pgGroupsRepository } from '../groups/groups.repository';
import { getUserCareerAndLearningPath } from '../learning/learning.service';
import { pgMatchingRepository } from '../matching/matching.repository';
import { rankMatchesForUser } from '../matching/matching.service';
import { listUserConversations } from '../messaging/messaging.service';
import { listOpportunitiesWithFit } from '../opportunities/opportunities.service';
import { listMyReceivedReferrals } from '../referrals/referrals.service';
import { listMySwapRequests } from '../swaps/swaps.service';
import { pgUsersRepository } from '../users/users.repository';

export async function getDashboardSummary(userId: number) {
  const [
    user,
    swapsData,
    learningData,
    matchCurrentUser,
    matchCandidates,
    activeSwapsMap,
    opportunities,
    referralsReceived,
    myGroups,
    conversations,
  ] = await Promise.all([
    pgUsersRepository.findSelfById(userId),
    listMySwapRequests(userId),
    getUserCareerAndLearningPath(userId),
    pgMatchingRepository.getMatchUserById(userId),
    pgMatchingRepository.getAllCandidateMatchUsers(userId),
    pgMatchingRepository.getActiveSwapsByUser(userId),
    listOpportunitiesWithFit(userId, {}),
    listMyReceivedReferrals(userId),
    pgGroupsRepository.listJoinedByUser(userId),
    listUserConversations(userId),
  ]);

  if (!user || !matchCurrentUser) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const completenessChecks = [
    { key: 'bio', label: 'Add a short bio', done: Boolean(user.bio && user.bio.trim().length >= 10) },
    { key: 'level', label: 'Set experience level', done: Boolean(user.experience_level) },
    { key: 'offered', label: 'Add skills you offer', done: user.offered_skills.length > 0 },
    { key: 'wanted', label: 'Add skills you want to learn', done: user.wanted_skills.length > 0 },
  ];
  const completenessPercent = Math.round(
    (completenessChecks.filter((c) => c.done).length / completenessChecks.length) * 100,
  );

  const allSwaps = [...swapsData.received, ...swapsData.sent];
  const activeSwaps = allSwaps.filter((s) => s.status === 'accepted');
  const pendingReceived = swapsData.received.filter((s) => s.status === 'pending');
  const pendingSent = swapsData.sent.filter((s) => s.status === 'pending');

  const topMatches = rankMatchesForUser(matchCurrentUser, matchCandidates)
    .filter((m) => !activeSwapsMap.has(m.candidate.id))
    .slice(0, 3);

  const topOpportunities = opportunities.slice(0, 3);
  const recentConversations = conversations.filter((c) => c.last_message !== null).slice(0, 4);

  return {
    profileCompleteness: {
      percent: completenessPercent,
      checks: completenessChecks,
    },
    activeSwaps,
    pendingRequests: {
      received: pendingReceived,
      sent: pendingSent,
    },
    learningProgress: {
      topCareerPath: learningData.careerPaths[0] ?? null,
      summary: learningData.learningPath.summary,
      nextSteps: learningData.learningPath.steps
        .filter((s) => s.status !== 'done')
        .slice(0, 3),
    },
    topMatches,
    topOpportunities,
    referralsReceived,
    myGroups,
    recentConversations,
  };
}
