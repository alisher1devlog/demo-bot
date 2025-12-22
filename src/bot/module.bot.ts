import { Module } from '@nestjs/common';
import { BotService } from './service.bot';

@Module({
  providers: [BotService],
})
export class BotModule {}
