import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import type { ListUsersInput, CreateUserInput, UpdateUserInput } from './schema';

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export async function createUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError(409, 'Bu e-posta zaten kullanımda');

  const hashed = await bcrypt.hash(input.password, 10);
  return prisma.user.create({
    data: { email: input.email, password: hashed, name: input.name, role: input.role },
    select: userSelect,
  });
}

export async function listUsers(input: ListUsersInput) {
  const where: Prisma.UserWhereInput = {};

  if (input.search) {
    where.OR = [
      { email: { contains: input.search, mode: 'insensitive' } },
      { name: { contains: input.search, mode: 'insensitive' } },
    ];
  }
  if (input.role !== undefined) where.role = input.role;
  if (input.isActive !== undefined) where.isActive = input.isActive;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { createdAt: 'desc' },
      skip: (input.page - 1) * input.limit,
      take: input.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page: input.page, limit: input.limit };
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, 'User not found');

  if (input.email && input.email !== user.email) {
    const existing = await prisma.user.findFirst({
      where: { email: input.email, NOT: { id } },
    });
    if (existing) throw new AppError(409, 'Email already in use');
  }

  return prisma.user.update({ where: { id }, data: input, select: userSelect });
}

export async function deleteUser(id: string, requesterId: string) {
  if (id === requesterId) throw new AppError(400, 'Cannot delete your own account');

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, 'User not found');

  await prisma.$transaction([
    prisma.refreshToken.deleteMany({ where: { userId: id } }),
    prisma.user.update({
      where: { id },
      data: { isActive: false, email: `deleted_${Date.now()}_${user.email}` },
    }),
  ]);
}

export async function toggleActivation(id: string, requesterId: string) {
  if (id === requesterId) throw new AppError(400, 'Cannot deactivate your own account');

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, 'User not found');

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
    select: userSelect,
  });

  // Revoke sessions when deactivating
  if (!updated.isActive) {
    await prisma.refreshToken.deleteMany({ where: { userId: id } });
  }

  return updated;
}
