import { query } from '../config/db';
import { pgUsersRepository, SelfUserProfile } from '../users/users.repository';

export interface AuthUserRow {
  id: number;
  handle: string;
  email: string;
  password_hash: string;
}

export interface AuthRepository {
  findByHandleCaseInsensitive(handle: string): Promise<AuthUserRow | null>;
  findByEmailCaseInsensitive(email: string): Promise<AuthUserRow | null>;
  findByEmailOrHandle(identifier: string): Promise<AuthUserRow | null>;
  createUser(input: {
    handle: string;
    email: string;
    passwordHash: string;
  }): Promise<SelfUserProfile>;
  getSelfProfile(userId: number): Promise<SelfUserProfile | null>;
}

export const pgAuthRepository: AuthRepository = {
  async findByHandleCaseInsensitive(handle: string): Promise<AuthUserRow | null> {
    const res = await query<AuthUserRow>(
      'SELECT id, handle, email, password_hash FROM users WHERE LOWER(handle) = LOWER($1) LIMIT 1',
      [handle],
    );
    return res.rows[0] ?? null;
  },

  async findByEmailCaseInsensitive(email: string): Promise<AuthUserRow | null> {
    const res = await query<AuthUserRow>(
      'SELECT id, handle, email, password_hash FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email],
    );
    return res.rows[0] ?? null;
  },

  async findByEmailOrHandle(identifier: string): Promise<AuthUserRow | null> {
    const res = await query<AuthUserRow>(
      `SELECT id, handle, email, password_hash
       FROM users
       WHERE LOWER(email) = LOWER($1) OR LOWER(handle) = LOWER($1)
       LIMIT 1`,
      [identifier],
    );
    return res.rows[0] ?? null;
  },

  async createUser({ handle, email, passwordHash }): Promise<SelfUserProfile> {
    const res = await query<{ id: number }>(
      `INSERT INTO users (handle, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [handle, email, passwordHash],
    );
    const created = await pgUsersRepository.findSelfById(res.rows[0].id);
    if (!created) {
      throw new Error('Failed to load newly created user');
    }
    return created;
  },

  async getSelfProfile(userId: number): Promise<SelfUserProfile | null> {
    return pgUsersRepository.findSelfById(userId);
  },
};
