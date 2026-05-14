import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import type { RegisterInput, LoginInput } from './schema';

function signAccessToken(userId: string, role: string): string {
  return jwt.sign({ sub: userId, role }, env.JWT_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function parseDurationMs(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = parseInt(match[1], 10);
  const units: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * units[match[2]];
}

function refreshExpiresAt(): Date {
  return new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));
}

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Email already in use');

  const hashed = await bcrypt.hash(input.password, 10);

  const { createdUser, refreshToken } = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: { email: input.email, password: hashed, name: input.name },
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
    });

    const refreshToken = signRefreshToken(createdUser.id);
    await tx.refreshToken.create({
      data: { token: refreshToken, userId: createdUser.id, expiresAt: refreshExpiresAt() },
    });

    return { createdUser, refreshToken };
  });

  const accessToken = signAccessToken(createdUser.id, createdUser.role);
  return { user: createdUser, accessToken, refreshToken };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive) throw new AppError(401, 'Invalid credentials');

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) throw new AppError(401, 'Invalid credentials');

  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: refreshExpiresAt() },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  };
}

export async function refresh(token: string) {
  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError(401, 'Refresh token not found or expired');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub as string } });
  if (!user || !user.isActive) throw new AppError(401, 'User not found or inactive');

  // Rotate: delete old, issue new. deleteMany avoids P2025 on concurrent requests.
  const { count } = await prisma.refreshToken.deleteMany({ where: { token } });
  if (count === 0) throw new AppError(401, 'Refresh token already used');

  const newRefreshToken = signRefreshToken(user.id);
  await prisma.refreshToken.create({
    data: { token: newRefreshToken, userId: user.id, expiresAt: refreshExpiresAt() },
  });

  const accessToken = signAccessToken(user.id, user.role);
  return { accessToken, refreshToken: newRefreshToken };
}

export async function logout(token: string) {
  await prisma.refreshToken.deleteMany({ where: { token } });
}
