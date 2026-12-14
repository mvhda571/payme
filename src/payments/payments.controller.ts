import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import {
  accountLookupSchema,
  paymentSchema,
  type AccountLookupDto,
  type PaymentDto,
} from './payments.schemas.js';

@Controller('api')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get('payments/catalog')
  getCatalog() {
    return this.payments.getCatalog();
  }

  @Get('payments/regions')
  getRegions() {
    return this.payments.getRegions();
  }

  @Get('payments/regions/:regionId/districts')
  getDistricts(@Param('regionId') regionId: string) {
    return this.payments.getDistricts(regionId);
  }

  @Post('payments/account-lookups')
  @HttpCode(200)
  lookupAccount(@Body({ schema: accountLookupSchema }) body: AccountLookupDto) {
    return this.payments.lookupAccount(body);
  }

  @Post('payments')
  @HttpCode(200)
  pay(@Body({ schema: paymentSchema }) body: PaymentDto) {
    return this.payments.pay(body);
  }

  @Get('payments/receipts/:receiptId')
  getReceipt(@Param('receiptId') receiptId: string) {
    return this.payments.getReceipt(receiptId);
  }
}
