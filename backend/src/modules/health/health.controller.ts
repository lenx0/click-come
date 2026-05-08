import { Controller, Get } from '@nestjs/common';
import { Public } from '../../common/decorators/roles.decorator';

@Controller('health')
export class HealthController {
  @Public() @Get() ok() {
    return { status: 'ok', service: 'click-come-api', timestamp: new Date().toISOString() };
  }
}
