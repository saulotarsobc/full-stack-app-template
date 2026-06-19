import { Module } from '@nestjs/common';
import { RabbitmqModule } from '../rabbitmq/rabbitmq.module';
import { BrasController } from './bras.controller';
import { BrasService } from './bras.service';

@Module({
  imports: [RabbitmqModule],
  controllers: [BrasController],
  providers: [BrasService],
  exports: [],
})
export class BrasModule {}
