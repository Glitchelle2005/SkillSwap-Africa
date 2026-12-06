import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../common/errors';
import { env } from '../config/env';
import { signAccessToken } from '../middleware/auth.middleware';
import { SelfUserProfile } from '../users/users.repository';
import { AuthRepository, pgAuthRepository } from './auth.repository';
import {
  ForgotPasswordBody,
  LoginBody,
  RegisterBody,
  ResetPasswordBody,
} from './auth.schemas';

export interface AuthResponse {
  token: string;
  user: SelfUserProfile;
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function registerUser(
  input: RegisterBody,
  repo: AuthRepository = pgAuthRepository,
): Promise<AuthResponse> {
  const normalizedHandle = input.handle.toLowerCase();
  const normalizedEmail = input.email.toLowerCase();

  const existingHandle = await repo.findByHandleCaseInsensitive(normalizedHandle);
  if (existingHandle) {
    throw new ConflictError(`Handle @${normalizedHandle} is already taken`, 'HANDLE_TAKEN');
  }

  const existingEmail = await repo.findByEmailCaseInsensitive(normalizedEmail);
  if (existingEmail) {
    throw new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await repo.createUser({
    handle: normalizedHandle,
    email: normalizedEmail,
    passwordHash,
  });

  const token = signAccessToken({ id: user.id, handle: user.handle });
  return { token, user };
}

export async function loginUser(
  input: LoginBody,
  repo: AuthRepository = pgAuthRepository,
): Promise<AuthResponse> {
  const authRow = await repo.findByEmailOrHandle(input.email);
  if (!authRow) {
    throw new UnauthorizedError('Invalid email/handle or password', 'INVALID_CREDENTIALS');
  }

  const valid = await bcrypt.compare(input.password, authRow.password_hash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email/handle or password', 'INVALID_CREDENTIALS');
  }

  const user = await repo.getSelfProfile(authRow.id);
  if (!user) {
    throw new NotFoundError('User profile not found', 'USER_NOT_FOUND');
  }

  const token = signAccessToken({ id: user.id, handle: user.handle });
  return { token, user };
}

export async function getCurrentUser(
  userId: number,
  repo: AuthRepository = pgAuthRepository,
): Promise<SelfUserProfile> {
  const user = await repo.getSelfProfile(userId);
  if (!user) {
    throw new UnauthorizedError('Session user no longer exists', 'UNAUTHORIZED');
  }
  return user;
}

export async function requestPasswordReset(
  input: ForgotPasswordBody,
  repo: AuthRepository = pgAuthRepository,
  nodeEnv: string = env.NODE_ENV,
): Promise<{ message: string; reset_link?: string; reset_token?: string }> {
  const genericMessage =
    'If an account with that email exists, a single-use 1-hour password reset link has been generated.';

  const user = await repo.findByEmailCaseInsensitive(input.email);
  if (!user) {
    return { message: genericMessage };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await repo.storePasswordResetToken(user.id, tokenHash, expiresAt);

  const primaryClientOrigin = env.CLIENT_URL.split(',')[0].trim().replace(/\/+$/, '');
  const resetLink = `${primaryClientOrigin}/reset-password?token=${rawToken}`;

  console.log(`[Password Reset] Reset link for @${user.handle}: ${resetLink}`);

  if (nodeEnv !== 'production') {
    return {
      message: genericMessage,
      reset_link: resetLink,
      reset_token: rawToken,
    };
  }

  return { message: genericMessage };
}

export async function confirmPasswordReset(
  input: ResetPasswordBody,
  repo: AuthRepository = pgAuthRepository,
): Promise<{ message: string }> {
  const tokenHash = hashResetToken(input.token);
  const newPasswordHash = await bcrypt.hash(input.password, 10);

  const consumed = await repo.consumeResetTokenAndUpdatePassword(tokenHash, newPasswordHash);
  if (!consumed) {
    throw new BadRequestError(
      'Password reset link is invalid, expired, or has already been used',
      'INVALID_OR_EXPIRED_RESET_TOKEN',
    );
  }

  return { message: 'Your password has been reset successfully. You can now sign in.' };
}
