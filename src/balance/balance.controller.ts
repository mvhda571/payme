import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BalanceService } from './balance.service.js';

@Controller('balance')
@ApiTags('Balance')
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the demo card balance' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Demo balance (not real Payme or card data).',
    schema: {
      type: 'object',
      properties: {
        balance: { type: 'number', example: 1_250_000 },
        currency: { type: 'string', example: 'UZS' },
        source: { type: 'string', enum: ['mock'], example: 'mock' },
      },
      required: ['balance', 'currency', 'source'],
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Missing or invalid bearer token.',
  })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'Demo balance is disabled in production.',
  })
  getBalance() {
    return this.balanceService.getBalance();
  }
}
