import {
  Body, Controller, Get, Injectable, Module, Param, Put,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}
  get(key: string) { return this.prisma.setting.findUnique({ where: { key } }); }
  list() { return this.prisma.setting.findMany(); }
  set(key: string, value: any) {
    return this.prisma.setting.upsert({
      where: { key }, create: { key, value }, update: { value },
    });
  }
}

@Controller('settings')
export class SettingsController {
  constructor(private readonly svc: SettingsService) {}
  @Public() @Get(':key') get(@Param('key') key: string) { return this.svc.get(key); }
  @Roles(Role.ADMIN) @Get() list() { return this.svc.list(); }
  @Roles(Role.ADMIN) @Put(':key') set(@Param('key') key: string, @Body() body: any) {
    return this.svc.set(key, body.value ?? body);
  }
}

@Module({ controllers: [SettingsController], providers: [SettingsService] })
export class SettingsModule {}
