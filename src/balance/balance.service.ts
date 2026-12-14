import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

@Injectable()
export class BalanceService {
  getBalance() {
    if (process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException(
        'Mock balance is disabled in production',
      );
    }

    return {
      balance: 1_250_000,
      currency: 'UZS',
      source: 'mock',
    } as const;
  }
}
