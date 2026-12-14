export const serviceCatalog = [
  { id: 'gas', name: 'Tabiiy gaz', accountLabel: 'Shaxsiy hisob raqami', requiresLocation: true },
  { id: 'water', name: 'Suv', accountLabel: 'Shaxsiy hisob raqami', requiresLocation: true },
  { id: 'electricity', name: 'Elektr energiyasi', accountLabel: 'Shaxsiy hisob raqami', requiresLocation: true },
  { id: 'mobile', name: 'Mobil aloqa', accountLabel: 'Telefon raqami', requiresLocation: false },
] as const;

export const mobileOperators = [
  { id: 'beeline', name: 'Beeline' },
  { id: 'ucell', name: 'Ucell' },
  { id: 'mobiuz', name: 'Mobiuz' },
  { id: 'uzmobile', name: 'UzMobile' },
  { id: 'humans', name: 'Humans' },
] as const;

// Namuna hududlar: to‘liq ma’muriy ro‘yxat Statistika agentligi SIAT katalogidan olinadi.
// https://siat.stat.uz/data/307/?lang=uz
export const regions = [
  { id: 'karakalpakstan', name: 'Qoraqalpog‘iston Respublikasi', districts: ['Nukus', 'Amudaryo', 'Beruniy', 'Chimboy'] },
  { id: 'andijan', name: 'Andijon viloyati', districts: ['Andijon', 'Asaka', 'Shahrixon'] },
  { id: 'bukhara', name: 'Buxoro viloyati', districts: ['Buxoro', 'G‘ijduvon', 'Kogon'] },
  { id: 'jizzakh', name: 'Jizzax viloyati', districts: ['Jizzax', 'Zomin', 'G‘allaorol'] },
  { id: 'kashkadarya', name: 'Qashqadaryo viloyati', districts: ['Qarshi', 'Shahrisabz', 'Kitob'] },
  { id: 'navoi', name: 'Navoiy viloyati', districts: ['Navoiy', 'Zarafshon', 'Karmana'] },
  { id: 'namangan', name: 'Namangan viloyati', districts: ['Namangan', 'Chortoq', 'Chust'] },
  { id: 'samarkand', name: 'Samarqand viloyati', districts: ['Samarqand', 'Urgut', 'Kattaqo‘rg‘on'] },
  { id: 'surkhandarya', name: 'Surxondaryo viloyati', districts: ['Termiz', 'Denov', 'Sherobod'] },
  { id: 'syrdarya', name: 'Sirdaryo viloyati', districts: ['Guliston', 'Yangiyer', 'Sayxunobod'] },
  { id: 'tashkent-region', name: 'Toshkent viloyati', districts: ['Nurafshon', 'Chirchiq', 'Qibray'] },
  { id: 'fergana', name: 'Farg‘ona viloyati', districts: ['Farg‘ona', 'Qo‘qon', 'Marg‘ilon'] },
  { id: 'khorezm', name: 'Xorazm viloyati', districts: ['Urganch', 'Xiva', 'Hazorasp'] },
  { id: 'tashkent-city', name: 'Toshkent shahri', districts: ['Chilonzor', 'Yunusobod', 'Mirzo Ulug‘bek'] },
] as const;

export type UtilityService = 'gas' | 'water' | 'electricity';
export type ServiceId = UtilityService | 'mobile';
export type OperatorId = (typeof mobileOperators)[number]['id'];

export interface DemoSubscriber {
  id: string;
  service: ServiceId;
  accountNumber: string;
  customerName: string;
  balanceDue: number;
  regionId?: string;
  districtId?: string;
  operatorId?: OperatorId;
}

export function createDemoSubscribers(): DemoSubscriber[] {
  const subscribers: DemoSubscriber[] = [
    { id: 'demo-gas-1', service: 'gas', accountNumber: '100000001', customerName: 'Ali Valiyev', balanceDue: 185_000, regionId: 'tashkent-city', districtId: 'chilonzor' },
    { id: 'demo-water-1', service: 'water', accountNumber: '200000001', customerName: 'Ali Valiyev', balanceDue: 76_000, regionId: 'tashkent-city', districtId: 'chilonzor' },
    { id: 'demo-electricity-1', service: 'electricity', accountNumber: '300000001', customerName: 'Ali Valiyev', balanceDue: 240_000, regionId: 'tashkent-city', districtId: 'chilonzor' },
  ];

  const mobileAccounts: { operatorId: OperatorId; accountNumber: string; customerName: string }[] = [
    { operatorId: 'beeline', accountNumber: '998901234567', customerName: 'Ali Valiyev' },
    { operatorId: 'ucell', accountNumber: '998931234567', customerName: 'Madina Karimova' },
    { operatorId: 'mobiuz', accountNumber: '998971234567', customerName: 'Jasur Rasulov' },
    { operatorId: 'uzmobile', accountNumber: '998991234567', customerName: 'Dilnoza Xasanova' },
    { operatorId: 'humans', accountNumber: '998333123456', customerName: 'Sardor Aliyev' },
  ];

  for (const [index, account] of mobileAccounts.entries()) {
    subscribers.push({
      id: `demo-mobile-${account.operatorId}`,
      service: 'mobile',
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      balanceDue: 50_000 + index * 25_000,
      operatorId: account.operatorId,
    });
  }

  return subscribers;
}
