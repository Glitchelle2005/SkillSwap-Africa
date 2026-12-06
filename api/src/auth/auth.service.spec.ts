import bcrypt from 'bcryptjs';
import { ConflictError, UnauthorizedError } from '../common/errors';
import { AuthRepository } from './auth.repository';
import { loginUser, registerUser } from './auth.service';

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
});
