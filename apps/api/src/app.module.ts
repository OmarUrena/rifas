import { DynamicModule, Module } from '@nestjs/common';
import { PrizesController, PublicBlessingsController } from './prizes/prizes.controller';
import { PrizesService } from './prizes/prizes.service';
import { OperationsController } from './operations/operations.controller';
import { OperationsService } from './operations/operations.service';
import { MediaController } from './catalog/media.controller';
import { CheckoutController } from './checkout/checkout.controller';
import { CheckoutService } from './checkout/checkout.service';
import { MulterModule } from '@nestjs/platform-express';
import { OrdersController, OrderUploadGuard, UploadCapacityInterceptor } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { ReceiptService } from './orders/receipt.service';
import { PrivateStorageService } from './orders/private-storage.service';
import { PaymentsController } from './payments/payments.controller';
import { PaymentsService } from './payments/payments.service';
import { FinancialAuthorization, FinancialGuard } from './auth/financial.guard';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerStorage, ThrottlerStorageService } from '@nestjs/throttler';
import { ClientThrottlerGuard } from './common/client-throttler.guard';
import { SharedThrottlerStorage } from './common/shared-throttler';
import { APP_CONFIG, AppConfig } from './config/config';
import { DatabaseService } from './database/database.service';
import { HealthController } from './health/health.controller';
import { AdminGuard } from './auth/admin.guard';
import { LotteryController } from './prizes/lottery.controller';
import { TicketLookupController } from './ticket-lookup/lookup.controller';
import { TicketLookupService } from './ticket-lookup/lookup.service';
import { LotteryService } from './prizes/lottery.service';
import { AdminSessionController } from './auth/admin-session.controller';
import { CatalogService } from './catalog/catalog.service';
import { MediaService } from './catalog/media.service';
import { AdminBankAccountsController, AdminRafflesController, PublicBankAccountsController, PublicRafflesController } from './catalog/catalog.controller';

@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [ThrottlerModule.forRoot({
        throttlers: [{ ttl: config.rateTtlMs, limit: config.rateLimit }],
        skipIf: context => config.httpRateStore === 'postgres' && context.getClass() === HealthController && context.getHandler().name === 'health',
      }),
        MulterModule.register({limits:{fileSize:config.receiptMaxBytes,files:1,fields:9,parts:10,fieldNameSize:64,fieldSize:512}})],
      controllers: [TicketLookupController,LotteryController,PrizesController,PublicBlessingsController,MediaController,OperationsController,HealthController,PublicRafflesController,PublicBankAccountsController,AdminBankAccountsController,AdminRafflesController,CheckoutController,OrdersController,PaymentsController,AdminSessionController],
      providers: [
        { provide: APP_CONFIG, useValue: config }, DatabaseService,AdminGuard,CatalogService,MediaService,CheckoutService,
        { provide: ThrottlerStorage, inject: [DatabaseService], useFactory: (db:DatabaseService) =>
          config.httpRateStore === 'postgres' ? new SharedThrottlerStorage(db,config) : new ThrottlerStorageService() },
        OrdersService,ReceiptService,PrivateStorageService,OrderUploadGuard,UploadCapacityInterceptor,
        TicketLookupService,LotteryService,PrizesService,OperationsService,PaymentsService,FinancialAuthorization,FinancialGuard,
        { provide: APP_GUARD, useClass: ClientThrottlerGuard },
      ],
    };
  }
}
