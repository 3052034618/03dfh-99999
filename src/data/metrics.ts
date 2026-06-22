import type { CoreMetrics, TrendData } from '@/types';

const generateMetrics = (storeId: string, storeName: string, base: number): CoreMetrics => {
  const consultation = Math.floor(base * (0.9 + Math.random() * 0.2));
  const deal = Math.floor(consultation * (0.55 + Math.random() * 0.15));
  const start = Math.floor(deal * (0.8 + Math.random() * 0.15));
  const complete = Math.floor(start * (0.85 + Math.random() * 0.12));
  
  return {
    storeId,
    storeName,
    date: '2026-06-22',
    consultationCount: consultation,
    dealCount: deal,
    startTreatmentCount: start,
    completeTreatmentCount: complete,
    dealRate: deal / consultation,
    startRate: start / deal,
    completeRate: complete / start,
    revenue: deal * 3500 + Math.floor(Math.random() * 50000),
  };
};

export const coreMetrics: CoreMetrics[] = [
  generateMetrics('store-001', '北京朝阳店', 280),
  generateMetrics('store-002', '上海浦东店', 320),
  generateMetrics('store-003', '广州天河店', 250),
  generateMetrics('store-004', '深圳南山店', 290),
  generateMetrics('store-005', '杭州西湖店', 220),
];

export const generateTrendData = (days: number = 30): TrendData[] => {
  const data: TrendData[] = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const base = 8 + Math.floor(Math.random() * 4);
    const consultation = base;
    const deal = Math.floor(consultation * (0.5 + Math.random() * 0.2));
    const start = Math.floor(deal * (0.75 + Math.random() * 0.2));
    const complete = Math.floor(start * (0.8 + Math.random() * 0.15));
    
    data.push({
      date: date.toISOString().split('T')[0],
      consultationCount: consultation,
      dealCount: deal,
      startTreatmentCount: start,
      completeTreatmentCount: complete,
      revenue: deal * 3200 + Math.floor(Math.random() * 8000),
    });
  }
  
  return data;
};

export const trendData = generateTrendData(30);
