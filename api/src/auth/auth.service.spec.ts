import bcrypt from 'bcryptjs';
import { BadRequestError, ConflictError, UnauthorizedError } from '../common/errors';
import { AuthRepository } from './auth.repository';
import {
  confirmPasswordReset,
  hashResetToken,
  loginUser,
  registerUser,
  requestPasswordReset,
} from './auth.service';

function makeMockAuthRepo(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    findByHandleCaseInsensitive: async () => null,
    findByEmailCaseInsensitive: async () => null,
    findByEmailOrHandle: async () => null,
    createUser: async ({ handle, email }) => ({
      id: 42,
      handle,
      email,
      bio: null,
      experience_level: null,
      avatar_url: null,
      onboarding_completed: false,
      created_at: new Date().toISOString(),
      offered_skills: [],
      wanted_skills: [],
    }),
    getSelfProfile: async (id) => ({
      id,
      handle: 'amina_dev',
      email: 'amina@demo.skillswap.africa',
      bio: 'Frontend dev',
      experience_level: 'intermediate',
      avatar_url: null,
      onboarding_completed: true,
      created_at: new Date().toISOString(),
      offered_skills: [],
      wanted_skills: [],
    }),
    storePasswordResetToken: async () => undefined,
    consumeResetTokenAndUpdatePassword: async () => true,
    ...overrides,
  };
}

describe('auth.service', () => {
  it('registers a new user with lowercase handle/email and never exposes password_hash', async () => {
    let storedHash = '';
    const repo = makeMockAuthRepo({
      createUser: async ({ handle, email, passwordHash }) => {
        storedHash = passwordHash;
        return {
          id: 10,
          handle,
          email,
          bio: null,
          experience_level: null,
          avatar_url: null,
          onboarding_completed: false,
          created_at: new Date().toISOString(),
          offered_skills: [],
          wanted_skills: [],
        };
      },
    });

    const result = await registerUser(
      { handle: 'NewBuilder_KE', email: 'Builder@Example.com', password: 'Password123!' },
      repo,
    );

    expect(result.user.handle).toBe('newbuilder_ke');
    expect(result.user.email).toBe('builder@example.com');
    expect('password_hash' in result.user).toBe(false);
    expect(result.token).toBeTruthy();
    expect(await bcrypt.compare('Password123!', storedHash)).toBe(true);
  });

  it('rejects duplicate handle case-insensitively with 409 HANDLE_TAKEN', async () => {
    const repo = makeMockAuthRepo({
      findByHandleCaseInsensitive: async () => ({
        id: 1,
        handle: 'amina_dev',
        email: 'amina@demo.skillswap.africa',
        password_hash: 'hash',
      }),
    });

    await expect(
      registerUser(
        { handle: 'AMINA_DEV', email: 'other@example.com', password: 'Password123!' },
        repo,
      ),
    ).rejects.toThrow(ConflictError);
  });

  it('rejects wrong password on login with 401 INVALID_CREDENTIALS', async () => {
    const hash = await bcrypt.hash('CorrectPassword123!', 10);
    const repo = makeMockAuthRepo({
      findByEmailOrHandle: async () => ({
        id: 1,
        handle: 'amina_dev',
        email: 'amina@demo.skillswap.africa',
        password_hash: hash,
      }),
    });

    await expect(
      loginUser({ email: 'amina@demo.skillswap.africa', password: 'WrongPassword!' }, repo),
    ).rejects.toThrow(UnauthorizedError);
  });

  it('stores only SHA-256 token hash on forgot-password and hides link in production', async () => {
    let savedHash = '';
    const repo = makeMockAuthRepo({
      findByEmailCaseInsensitive: async () => ({
        id: 1,
        handle: 'amina_dev',
        email: 'amina@demo.skillswap.africa',
        password_hash: 'hash',
      }),
      storePasswordResetToken: async (_uid, tokenHash) => {
        savedHash = tokenHash;
      },
    });

    const devRes = await requestPasswordReset(
      { email: 'amina@demo.skillswap.africa' },
      repo,
      'test',
    );
    expect(devRes.reset_token).toBeTruthy();
    expect(savedHash).toBe(hashResetToken(devRes.reset_token!));
    expect(savedHash).not.toBe(devRes.reset_token);

    const prodRes = await requestPasswordReset(
      { email: 'amina@demo.skillswap.africa' },
      repo,
      'production',
    );
    expect(prodRes.reset_link).toBeUndefined();
    expect(prodRes.reset_token).toBeUndefined();
  });

  it('rejects expired or already-used reset tokens with 400 BadRequestError', async () => {
    const repo = makeMockAuthRepo({
      consumeResetTokenAndUpdatePassword: async () => false,
    });

    await expect(
      confirmPasswordReset(
        { token: '0123456789abcdef0123456789abcdef', password: 'NewPassword123!' },
        repo,
      ),
    ).rejects.toThrow(BadRequestError);
  });
});
