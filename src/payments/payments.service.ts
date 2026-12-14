import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  createDemoSubscribers,
  mobileOperators,
  regions,
  serviceCatalog,
  type DemoSubscriber,
  type ServiceId,
} from './payments.data.js';
import type { AccountLookupDto, PaymentDto } from './payments.schemas.js';

interface AccountLookup {
  id: string;
  subscriberId: string;
  expiresAt: number;
  used: boolean;
}

export interface PaymentReceipt {
  receiptId: string;
  status: 'paid';
  demo: true;
  service: ServiceId;
  serviceName: string;
  providerName?: string;
  subscriberName: string;
  accountNumber: string;
  region?: string;
  district?: string;
  amount: number;
  currency: 'UZS';
  paidAt: string;
  remainingBalanceDue: number;
}

const lookupLifetimeMs = 5 * 60 * 1000;

@Injectable()
export class PaymentsService {
  private readonly subscribers = new Map<string, DemoSubscriber>(
    createDemoSubscribers().map((subscriber) => [subscriber.id, subscriber]),
  );
  private readonly lookups = new Map<string, AccountLookup>();
  private readonly receipts = new Map<string, PaymentReceipt>();

  getCatalog() {
    return {
      services: serviceCatalog,
      mobileOperators,
      currency: 'UZS',
      demo: true,
    };
  }

  getRegions() {
    return {
      regions: regions.map(({ id, name }) => ({ id, name })),
      demo: true,
    };
  }

  getDistricts(regionId: string) {
    const region = regions.find((item) => item.id === regionId);
    if (!region) throw new NotFoundException('Viloyat topilmadi');
    return {
      region: { id: region.id, name: region.name },
      districts: region.districts.map((name) => ({
        id: this.toDistrictId(name),
        name,
      })),
      demo: true,
    };
  }

  lookupAccount(input: AccountLookupDto) {
    const subscriber = this.findSubscriber(input);
    const lookupId = randomUUID();
    const expiresAt = Date.now() + lookupLifetimeMs;
    this.lookups.set(lookupId, {
      id: lookupId,
      subscriberId: subscriber.id,
      expiresAt,
      used: false,
    });

    const service = serviceCatalog.find((item) => item.id === subscriber.service)!;
    const operator = subscriber.operatorId
      ? mobileOperators.find((item) => item.id === subscriber.operatorId)
      : undefined;
    const region = subscriber.regionId
      ? regions.find((item) => item.id === subscriber.regionId)
      : undefined;
    const districtName = region?.districts.find(
      (name) => this.toDistrictId(name) === subscriber.districtId,
    );

    return {
      lookupId,
      expiresAt: new Date(expiresAt).toISOString(),
      service: { id: service.id, name: service.name },
      ...(operator ? { provider: operator } : {}),
      subscriber: {
        name: subscriber.customerName,
        accountNumber: subscriber.accountNumber,
        ...(region ? { region: { id: region.id, name: region.name } } : {}),
        ...(districtName ? { district: districtName } : {}),
      },
      balanceDue: subscriber.balanceDue,
      currency: 'UZS',
      demo: true,
      message: 'Abonent topildi. To‘lov summasini kiriting.',
    };
  }

  pay(input: PaymentDto) {
    const lookup = this.lookups.get(input.lookupId);
    if (!lookup) throw new NotFoundException('Hisob tekshiruvi topilmadi');
    if (lookup.expiresAt <= Date.now()) {
      this.lookups.delete(lookup.id);
      throw new BadRequestException('Hisob tekshiruvi muddati tugagan. Qayta tekshiring.');
    }
    if (lookup.used) {
      throw new ConflictException('Bu hisob tekshiruvi bilan to‘lov allaqachon bajarilgan');
    }

    const subscriber = this.subscribers.get(lookup.subscriberId);
    if (!subscriber) throw new NotFoundException('Abonent topilmadi');
    if (input.amount > subscriber.balanceDue) {
      throw new BadRequestException({
        message: 'To‘lov summasi qarzdorlikdan oshmasligi kerak',
        balanceDue: subscriber.balanceDue,
        currency: 'UZS',
      });
    }

    // Demo provayder: qarzdorlikdan ayiradi, haqiqiy pul o‘tkazmaydi.
    subscriber.balanceDue -= input.amount;
    lookup.used = true;
    const receipt = this.makeReceipt(subscriber, input.amount);
    this.receipts.set(receipt.receiptId, receipt);
    return receipt;
  }

  getReceipt(receiptId: string) {
    const receipt = this.receipts.get(receiptId);
    if (!receipt) throw new NotFoundException('Chek topilmadi');
    return receipt;
  }

  private findSubscriber(input: AccountLookupDto) {
    const subscriber = [...this.subscribers.values()].find((item) => {
      if (
        item.service !== input.service ||
        item.accountNumber !== input.accountNumber
      ) {
        return false;
      }
      if (input.service === 'mobile') return item.operatorId === input.operatorId;
      return item.regionId === input.regionId && item.districtId === input.districtId;
    });
    if (!subscriber) {
      throw new NotFoundException('Bu ma’lumotlar bo‘yicha demo abonent topilmadi');
    }
    return subscriber;
  }

  private makeReceipt(subscriber: DemoSubscriber, amount: number): PaymentReceipt {
    const service = serviceCatalog.find((item) => item.id === subscriber.service)!;
    const operator = subscriber.operatorId
      ? mobileOperators.find((item) => item.id === subscriber.operatorId)
      : undefined;
    const region = subscriber.regionId
      ? regions.find((item) => item.id === subscriber.regionId)
      : undefined;
    const district = region?.districts.find(
      (name) => this.toDistrictId(name) === subscriber.districtId,
    );
    return {
      receiptId: randomUUID(),
      status: 'paid',
      demo: true,
      service: subscriber.service,
      serviceName: service.name,
      ...(operator ? { providerName: operator.name } : {}),
      subscriberName: subscriber.customerName,
      accountNumber: subscriber.accountNumber,
      ...(region ? { region: region.name } : {}),
      ...(district ? { district: district } : {}),
      amount,
      currency: 'UZS',
      paidAt: new Date().toISOString(),
      remainingBalanceDue: subscriber.balanceDue,
    };
  }

  private toDistrictId(name: string) {
    return name
      .toLocaleLowerCase('uz-UZ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
