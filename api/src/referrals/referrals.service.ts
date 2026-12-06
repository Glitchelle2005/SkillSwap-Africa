import {
  OpportunitiesRepository,
  pgOpportunitiesRepository,
} from '../opportunities/opportunities.repository';
import { validateCreateReferral } from './referral-rules';
import { pgReferralsRepository, ReferralsRepository } from './referrals.repository';
import { CreateReferralBody } from './referrals.schemas';

export async function createPeerReferral(
  recommenderId: number,
  input: CreateReferralBody,
  referralsRepo: ReferralsRepository = pgReferralsRepository,
  oppsRepo: OpportunitiesRepository = pgOpportunitiesRepository,
) {
  const [opportunityExists, hasAcceptedSwapBetweenPair, alreadyReferred] =
    await Promise.all([
      oppsRepo.existsById(input.opportunity_id),
      input.recommended_id === recommenderId
        ? Promise.resolve(false)
        : referralsRepo.hasAcceptedSwapBetweenPair(recommenderId, input.recommended_id),
      referralsRepo.hasExistingReferral(
        input.opportunity_id,
        recommenderId,
        input.recommended_id,
      ),
    ]);

  validateCreateReferral({
    opportunityExists,
    recommenderId,
    recommendedId: input.recommended_id,
    hasAcceptedSwapBetweenPair,
    alreadyReferred,
  });

  return referralsRepo.createReferral({
    opportunityId: input.opportunity_id,
    recommenderId,
    recommendedId: input.recommended_id,
    reason: input.reason.trim(),
  });
}

export async function listMyAcceptedConnections(
  userId: number,
  referralsRepo: ReferralsRepository = pgReferralsRepository,
) {
  return referralsRepo.listAcceptedConnections(userId);
}

export async function listMyReceivedReferrals(
  userId: number,
  referralsRepo: ReferralsRepository = pgReferralsRepository,
) {
  return referralsRepo.listReceivedReferrals(userId);
}
