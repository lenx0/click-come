import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  list(role?: Role) {
    return this.prisma.user.findMany({
      where: { deletedAt: null, ...(role ? { role } : {}) },
      select: {
        id: true, name: true, email: true, phone: true, role: true,
        active: true, createdAt: true, lastLoginAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const u = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true, name: true, email: true, phone: true, role: true, active: true,
      },
    });
    if (!u) throw new NotFoundException('Usuário não encontrado');
    return u;
  }

  async create(data: {
    name: string; email: string; password: string; phone?: string; role: Role;
  }) {
    const passwordHash = await bcrypt.hash(data.password, 12);
    return this.prisma.user.create({
      data: {
        name: data.name, email: data.email, phone: data.phone,
        role: data.role, passwordHash,
      },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async update(id: string, data: { name?: string; phone?: string; active?: boolean; role?: Role }) {
    return this.prisma.user.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.user.update({
      where: { id }, data: { deletedAt: new Date(), active: false },
    });
  }
}
