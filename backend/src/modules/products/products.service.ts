import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  list(params: { search?: string; categoryId?: string; featured?: boolean }) {
    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      available: true,
      ...(params.search && {
        OR: [
          { name: { contains: params.search, mode: 'insensitive' } },
          { description: { contains: params.search, mode: 'insensitive' } },
        ],
      }),
      ...(params.categoryId && { categoryId: params.categoryId }),
      ...(params.featured !== undefined && { featured: params.featured }),
    };
    return this.prisma.product.findMany({
      where,
      include: {
        category: true,
        additionals: { include: { additional: true } },
      },
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
  }

  async bySlug(slug: string) {
    const p = await this.prisma.product.findFirst({
      where: { slug, deletedAt: null },
      include: {
        category: true,
        additionals: { include: { additional: true } },
      },
    });
    if (!p) throw new NotFoundException('Produto não encontrado');
    return p;
  }

  create(data: any) {
    const { additionals, ...rest } = data;
    return this.prisma.product.create({
      data: {
        ...rest,
        additionals: additionals?.length ? {
          create: additionals.map((a: any) => ({
            additionalId: a.additionalId,
            required: !!a.required,
            maxQuantity: a.maxQuantity ?? 1,
          })),
        } : undefined,
      },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.product.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.product.update({
      where: { id }, data: { deletedAt: new Date(), available: false },
    });
  }

  async topSelling(limit = 5) {
    const result = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });
    const ids = result.map(r => r.productId);
    if (!ids.length) return [];
    const products = await this.prisma.product.findMany({
      where: { id: { in: ids } },
    });
    return result
      .map(r => ({ ...products.find(p => p.id === r.productId), sold: r._sum.quantity }))
      .filter(Boolean);
  }
}
