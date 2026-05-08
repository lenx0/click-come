import {
  BadRequestException, Injectable, NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CouponsService } from '../coupons/coupons.module';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly coupons: CouponsService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async create(dto: CreateOrderDto, userId?: string) {
    if (!dto.items?.length) throw new BadRequestException('Pedido sem itens');

    const productIds = dto.items.map(i => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, deletedAt: null, available: true },
    });
    if (products.length !== productIds.length) {
      throw new BadRequestException('Produto indisponível no pedido');
    }

    const additionalIds = dto.items.flatMap(i => i.additionals?.map(a => a.additionalId) ?? []);
    const additionals = additionalIds.length
      ? await this.prisma.additional.findMany({ where: { id: { in: additionalIds } } })
      : [];

    let subtotal = 0;
    const itemsCreate: Prisma.OrderItemCreateWithoutOrderInput[] = dto.items.map(i => {
      const product = products.find(p => p.id === i.productId)!;
      const unitPrice = Number(product.promoPrice ?? product.price);
      const addCreate = (i.additionals ?? []).map(a => {
        const ad = additionals.find(x => x.id === a.additionalId)!;
        return {
          additionalId: ad.id,
          name: ad.name,
          unitPrice: ad.price,
          quantity: a.quantity,
        };
      });
      const addTotal = addCreate.reduce((s, a) => s + Number(a.unitPrice) * a.quantity, 0);
      const total = (unitPrice + addTotal) * i.quantity;
      subtotal += total;
      return {
        product: { connect: { id: product.id } },
        productName: product.name,
        unitPrice,
        quantity: i.quantity,
        notes: i.notes,
        total,
        additionals: { create: addCreate },
      };
    });

    let discount = 0;
    let couponId: string | undefined;
    if (dto.couponCode) {
      const v = await this.coupons.validate(dto.couponCode, subtotal);
      discount = v.discount;
      couponId = v.id;
    }

    const settings = await this.prisma.setting.findUnique({ where: { key: 'store' } });
    const deliveryFee = dto.deliveryType === 'DELIVERY'
      ? Number((settings?.value as any)?.deliveryFee ?? 0)
      : 0;

    const total = +(subtotal + deliveryFee - discount).toFixed(2);

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId,
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          deliveryType: dto.deliveryType,
          addressId: dto.addressId,
          notes: dto.notes,
          couponId,
          changeFor: dto.changeFor,
          subtotal, deliveryFee, discount, total,
          status: 'RECEIVED',
          receivedAt: new Date(),
          items: { create: itemsCreate },
          payment: {
            create: {
              method: dto.paymentMethod,
              amount: total,
              status: 'PENDING',
            },
          },
        },
        include: {
          items: { include: { additionals: true } },
          payment: true,
        },
      });

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      // baixa de estoque para produtos com trackStock
      for (const i of dto.items) {
        const p = products.find(x => x.id === i.productId)!;
        if (p.trackStock) {
          await tx.product.update({
            where: { id: p.id },
            data: { stock: { decrement: i.quantity } },
          });
          await tx.stockMovement.create({
            data: {
              productId: p.id, type: 'OUT', quantity: i.quantity,
              orderId: created.id, reason: 'order',
            },
          });
        }
      }

      return created;
    });

    this.realtime.emitOrderCreated(order);
    return order;
  }

  list(filters: { status?: OrderStatus; from?: Date; to?: Date; userId?: string }) {
    return this.prisma.order.findMany({
      where: {
        ...(filters.status && { status: filters.status }),
        ...(filters.userId && { userId: filters.userId }),
        ...(filters.from || filters.to ? {
          createdAt: { gte: filters.from, lte: filters.to },
        } : {}),
      },
      include: {
        items: { include: { additionals: true } },
        payment: true, address: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async byId(id: string) {
    const o = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { additionals: true, product: true } },
        payment: true, address: true, delivery: true,
      },
    });
    if (!o) throw new NotFoundException('Pedido não encontrado');
    return o;
  }

  async listKitchen() {
    return this.prisma.order.findMany({
      where: { status: { in: ['RECEIVED', 'IN_PREPARATION', 'READY'] } },
      include: { items: { include: { additionals: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateStatus(id: string, status: OrderStatus, reason?: string) {
    const data: Prisma.OrderUpdateInput = { status };
    const now = new Date();
    if (status === 'IN_PREPARATION') data.preparingAt = now;
    if (status === 'READY') data.readyAt = now;
    if (status === 'OUT_FOR_DELIVERY') data.outForDeliveryAt = now;
    if (status === 'DELIVERED') data.deliveredAt = now;
    if (status === 'FINISHED') data.finishedAt = now;
    if (status === 'CANCELED') {
      data.canceledAt = now;
      data.cancelReason = reason;
    }
    const order = await this.prisma.order.update({
      where: { id }, data,
      include: { items: { include: { additionals: true } } },
    });
    this.realtime.emitOrderUpdated(order);
    return order;
  }
}
