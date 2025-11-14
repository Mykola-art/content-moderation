import { Module } from '@nestjs/common';
import { ContentModerationModule } from './domains/content-moderation/content-moderation.module';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import * as redisStore from 'cache-manager-ioredis-yet';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ContentModerationModule,
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        store: redisStore,
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
        ttl: 3_600_000,
      }),
    }),
  ],
  controllers: []
})
export class AppModule {}
