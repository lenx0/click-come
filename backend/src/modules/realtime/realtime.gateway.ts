import {
  OnGatewayConnection, OnGatewayDisconnect,
  SubscribeMessage, WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger('Realtime');

  handleConnection(socket: Socket) {
    this.logger.log(`socket connected: ${socket.id}`);
  }
  handleDisconnect(socket: Socket) {
    this.logger.log(`socket disconnected: ${socket.id}`);
  }

  @SubscribeMessage('join:kitchen')
  joinKitchen(socket: Socket) { socket.join('kitchen'); }

  @SubscribeMessage('join:delivery')
  joinDelivery(socket: Socket) { socket.join('delivery'); }

  @SubscribeMessage('join:order')
  joinOrder(socket: Socket, orderId: string) { socket.join(`order:${orderId}`); }

  emitOrderCreated(order: any) {
    this.server.to('kitchen').emit('order:new', order);
    this.server.to(`order:${order.id}`).emit('order:update', order);
  }
  emitOrderUpdated(order: any) {
    this.server.to('kitchen').emit('order:update', order);
    this.server.to('delivery').emit('order:update', order);
    this.server.to(`order:${order.id}`).emit('order:update', order);
  }
}
