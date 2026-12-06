import { query, withTransaction } from '../config/db';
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
  storePasswordResetToken(userId: number, tokenHash: string, expiresAt: Date): Promise<void>;
  consumeResetTokenAndUpdatePassword(tokenHash: string, newPasswordHash: string): Promise<boolean>;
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

  async storePasswordResetToken(
    userId: number,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    await query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, tokenHash, expiresAt.toISOString()],
    );
  },

  async consumeResetTokenAndUpdatePassword(
    tokenHash: string,
    newPasswordHash: string,
  ): Promise<boolean> {
    return withTransaction(async (client) => {
      const tokenRes = await client.query<{ id: number; user_id: number }>(
        `SELECT id, user_id
         FROM password_reset_tokens
         WHERE token_hash = $1
           AND used_at IS NULL
           AND expires_at > NOW()
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE`,
        [tokenHash],
      );

      const row = tokenRes.rows[0];
      if (!row) {
        return false;
      }

      await client.query(
        'UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1',
        [row.id],
      );

      await client.query(
        'UPDATE users SET password_hash = $1 WHERE id = $2',
        [newPasswordHash, row.user_id],
      );

      return true;
    });
  },
};
