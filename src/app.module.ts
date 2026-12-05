import { ExpressAdapter } from '@bull-board/express';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ClientThrottlerGuard } from './common/guards/client-throttler.guard';
import { queuesAuth } from './common/queues-auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { CommonModule } from './common/common.module';
import { MailModule } from './common/mail/mail.module';
import { DatabaseModule } from './database/database.module';
import { DriversModule } from './drivers/drivers.module';
import { env } from './env';
import { ImageModule } from './image/image.module';
import { InvitesModule } from './invites/invites.module';
import { LocationsModule } from './locations/locations.module';
import { OverviewModule } from './overview/overview.module';
import { PdfModule } from './pdf/pdf.module';
import { PowerSyncModule } from './powersync/powersync.module';
import { SettingsModule } from './settings/settings.module';
import { TracksModule } from './tracks/tracks.module';
import { TemplateModule } from './template/template.module';
import { UsersModule } from './users/users.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { AnalyzeSiteModule } from './analyze-site/analyze-site.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { DriveModule } from './drive/drive.module';
import { InboundModule } from './inbound/inbound.module';
import { GeofencesModule } from './geofences/geofences.module';
import { PushModule } from './push/push.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    // Every route: 120 requests a minute per visitor. Costly routes set tighter limits with @Throttle.
    // ponytail: counters live in memory, so they reset on restart; move to Redis storage if this runs on several instances
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }]),
    BullModule.forRoot({
      connection: {
        host: env.REDIS_HOST,
        port: env.REDIS_PORT,
        username: env.REDIS_USERNAME,
        password: env.REDIS_PASSWORD,
        ...(env.REDIS_TLS === 'true' && { tls: {} }),
      },
    }),
    BullBoardModule.forRoot({
      route: '/queues',
      adapter: ExpressAdapter,
      middleware: queuesAuth,
    }),
    CommonModule,
    MailModule,
    ImageModule,
    PdfModule,
    TemplateModule,
    DatabaseModule,
    PowerSyncModule,
    LocationsModule,
    TracksModule,
    AuthModule.register(),
    UsersModule,
    DriversModule,
    VehiclesModule,
    InvitesModule,
    SettingsModule,
    OverviewModule,
    AnalyticsModule,
    AnalyzeSiteModule,
    DriveModule,
    ChatModule,
    InboundModule,
    GeofencesModule,
    PushModule,
    ReportsModule,
  ],

  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ClientThrottlerGuard }],
})
export class AppModule {}
