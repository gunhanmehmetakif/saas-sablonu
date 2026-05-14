import bcrypt from 'bcryptjs';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import type { UpdateProfileInput, ChangePasswordInput } from './schema';

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
  });
  if (!user) throw new AppError(404, 'User not found');
  return user;
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  if (input.email) {
    const existing = await prisma.user.findFirst({
      where: { email: input.email, NOT: { id: userId } },
    });
    if (existing) throw new AppError(409, 'Email already in use');
  }

  return prisma.user.update({
    where: { id: userId },
    data: input,
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
  });
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, 'User not found');

  const valid = await bcrypt.compare(input.currentPassword, user.password);
  if (!valid) throw new AppError(400, 'Current password is incorrect');

  const hashed = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });

  // Invalidate all refresh tokens after password change
  await prisma.refreshToken.deleteMany({ where: { userId } });
}
