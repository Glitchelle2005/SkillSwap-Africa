import bcrypt from 'bcryptjs';
import { ConflictError, NotFoundError, UnauthorizedError } from '../common/errors';
import { signAccessToken } from '../middleware/auth.middleware';
import { SelfUserProfile } from '../users/users.repository';
import { AuthRepository, pgAuthRepository } from './auth.repository';
import { LoginBody, RegisterBody } from './auth.schemas';

export interface AuthResponse {
  token: string;
  user: SelfUserProfile;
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
