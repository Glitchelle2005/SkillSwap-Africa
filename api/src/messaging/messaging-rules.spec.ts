import { ForbiddenError } from '../common/errors';
import { assertCanAccessConversation, ConversationRuleContext } from './messaging-rules';

describe('messaging-rules (pure permission checks)', () => {
  const acceptedSwapConv: ConversationRuleContext = {
    id: 1,
    swap_request_id: 10,
    swap_status: 'accepted',
    group_id: null,
    participantUserIds: [1, 2],
  };

  it('allows participants in an accepted swap conversation', () => {
    expect(() => assertCanAccessConversation(acceptedSwapConv, 1)).not.toThrow();
    expect(() => assertCanAccessConversation(acceptedSwapConv, 2)).not.toThrow();
  });

  it('rejects non-participants with 403 ForbiddenError', () => {
    expect(() => assertCanAccessConversation(acceptedSwapConv, 99)).toThrow(ForbiddenError);
  });

  it('rejects messaging on a pending, rejected, or cancelled swap with 403', () => {
    expect(() =>
      assertCanAccessConversation({ ...acceptedSwapConv, swap_status: 'pending' }, 1),
    ).toThrow(ForbiddenError);

    expect(() =>
      assertCanAccessConversation({ ...acceptedSwapConv, swap_status: 'rejected' }, 1),
    ).toThrow(ForbiddenError);

    expect(() =>
      assertCanAccessConversation({ ...acceptedSwapConv, swap_status: 'cancelled' }, 2),
    ).toThrow(ForbiddenError);
  });

  it('allows group members in multi-participant group conversations and rejects non-members', () => {
    const groupConv: ConversationRuleContext = {
      id: 2,
      swap_request_id: null,
      swap_status: null,
      group_id: 5,
      participantUserIds: [1, 2, 3, 4],
    };

    expect(() => assertCanAccessConversation(groupConv, 3)).not.toThrow();
    expect(() => assertCanAccessConversation(groupConv, 8)).toThrow(ForbiddenError);
  });
});
