import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.category.findMany({
      where: { deletedAt: null, active: true },
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
    });
  }

  listAll() {
    return this.prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: { position: 'asc' },
    });
  }

  create(data: { name: string; slug: string; description?: string; image?: string; position?: number }) {
    return this.prisma.category.create({ data });
  }

  async update(id: string, data: any) {
    const exists = await this.prisma.category.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Categoria não encontrada');
    return this.prisma.category.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.category.update({
      where: { id }, data: { deletedAt: new Date(), active: false },
    });
  }
}
