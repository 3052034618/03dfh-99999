import type { WeeklyReport, ExportHistory, CoreMetrics } from '@/types';

const staffNames = ['张明', '李华', '王芳', '刘伟', '陈静', '李雯', '王婷', '张雪'];
const roles = ['医生', '医生', '医生', '医生', '医生', '顾问', '顾问', '顾问'];

const equipmentNames = ['光子嫩肤仪A', '光子嫩肤仪B', '水光治疗仪', '微针治疗仪', '皮肤检测仪'];
const equipmentModels = ['M22王者之冠', 'BB光', '德玛莎', '黄金微针', 'VISIA7'];

export interface WeeklyReportDisplay {
  id: string;
  storeId: string;
  storeName: string;
  period: string;
  coreMetrics: {
    consultationCount: number;
    transactionCount: number;
    conversionRate: number;
    startRate: number;
    completionRate: number;
    totalRevenue: number;
    avgTransactionAmount: number;
    trends: {
      consultation: { value: number; isPositive: boolean };
      transaction: { value: number; isPositive: boolean };
      conversion: { value: number; isPositive: boolean };
      revenue: { value: number; isPositive: boolean };
    };
  };
  keyPoints: Array<{
    content: string;
    suggestion: string;
    priority: 'high' | 'medium' | 'low';
  }>;
}

export interface StoreComparison {
  id: string;
  storeId: string;
  storeName: string;
  city: string;
  consultationCount: number;
  transactionCount: number;
  conversionRate: number;
  startRate: number;
  completionRate: number;
  avgTransactionAmount: number;
  totalRevenue: number;
  riskCount: number;
}

export interface PriceComparison {
  id: string;
  packageName: string;
  storeA: number;
  storeB: number;
  storeC: number;
  storeD: number;
  storeE: number;
}

const generateWeeklyReport = (storeId: string, storeName: string): WeeklyReportDisplay => {
  const weekEnd = new Date();
  const weekStart = new Date(weekEnd);
  weekStart.setDate(weekStart.getDate() - 6);
  
  const consultation = 80 + Math.floor(Math.random() * 40);
  const transaction = Math.floor(consultation * (0.55 + Math.random() * 0.15));
  const start = Math.floor(transaction * (0.8 + Math.random() * 0.15));
  const complete = Math.floor(start * (0.85 + Math.random() * 0.12));
  
  return {
    id: `rpt-${storeId}-${Date.now()}`,
    storeId,
    storeName,
    period: `${weekStart.toISOString().split('T')[0]} 至 ${weekEnd.toISOString().split('T')[0]}`,
    coreMetrics: {
      consultationCount: consultation,
      transactionCount: transaction,
      conversionRate: transaction / consultation,
      startRate: start / transaction,
      completionRate: complete / start,
      totalRevenue: transaction * 3500 + Math.floor(Math.random() * 30000),
      avgTransactionAmount: 3200 + Math.floor(Math.random() * 800),
      trends: {
        consultation: { value: 0.08 + Math.random() * 0.05, isPositive: true },
        transaction: { value: 0.05 + Math.random() * 0.05, isPositive: Math.random() > 0.3 },
        conversion: { value: 0.02 + Math.random() * 0.03, isPositive: Math.random() > 0.4 },
        revenue: { value: 0.10 + Math.random() * 0.05, isPositive: true },
      },
    },
    keyPoints: [
      {
        content: '周三下午客流量较低，仅为高峰时段的45%',
        suggestion: '建议安排员工培训或设备维护，可推出周三专属优惠活动',
        priority: 'medium',
      },
      {
        content: '光子嫩肤仪A利用率达到88%，高峰时段等待时间超过30分钟',
        suggestion: '建议考虑在高峰时段增加设备或调整预约，引导客户错峰到店',
        priority: 'high',
      },
      {
        content: '新客成交率较上周下降3.2个百分点',
        suggestion: '建议加强咨询师的销售技巧培训，优化新客接待流程',
        priority: 'high',
      },
      {
        content: '敏感肌客户占比上升至28%，较上月增加5个百分点',
        suggestion: '建议增加敏感肌修护项目的推广，培训医生相关专业知识',
        priority: 'medium',
      },
      {
        content: '周末预约紧张，部分客户需等待3天以上',
        suggestion: '建议优化预约系统，推出平日优惠引导客户错峰',
        priority: 'low',
      },
    ],
  };
};

export const weeklyReport: WeeklyReportDisplay = generateWeeklyReport('store-001', '北京朝阳店');

export const weeklyReports: WeeklyReport[] = [
  generateWeeklyReport('store-001', '北京朝阳店') as unknown as WeeklyReport,
  generateWeeklyReport('store-002', '上海浦东店') as unknown as WeeklyReport,
  generateWeeklyReport('store-003', '广州天河店') as unknown as WeeklyReport,
  generateWeeklyReport('store-004', '深圳南山店') as unknown as WeeklyReport,
  generateWeeklyReport('store-005', '杭州西湖店') as unknown as WeeklyReport,
];

export const storeComparisonData: StoreComparison[] = [
  {
    id: 'cmp-001',
    storeId: 'store-001',
    storeName: '国贸店',
    city: '北京',
    consultationCount: 156,
    transactionCount: 89,
    conversionRate: 0.57,
    startRate: 0.92,
    completionRate: 0.88,
    avgTransactionAmount: 3680,
    totalRevenue: 327520,
    riskCount: 2,
  },
  {
    id: 'cmp-002',
    storeId: 'store-002',
    storeName: '朝阳店',
    city: '北京',
    consultationCount: 142,
    transactionCount: 72,
    conversionRate: 0.51,
    startRate: 0.89,
    completionRate: 0.85,
    avgTransactionAmount: 3420,
    totalRevenue: 246240,
    riskCount: 4,
  },
  {
    id: 'cmp-003',
    storeId: 'store-003',
    storeName: '海淀店',
    city: '北京',
    consultationCount: 128,
    transactionCount: 58,
    conversionRate: 0.45,
    startRate: 0.86,
    completionRate: 0.82,
    avgTransactionAmount: 3280,
    totalRevenue: 190240,
    riskCount: 3,
  },
  {
    id: 'cmp-004',
    storeId: 'store-004',
    storeName: '望京店',
    city: '北京',
    consultationCount: 138,
    transactionCount: 65,
    conversionRate: 0.47,
    startRate: 0.88,
    completionRate: 0.84,
    avgTransactionAmount: 3520,
    totalRevenue: 228800,
    riskCount: 1,
  },
  {
    id: 'cmp-005',
    storeId: 'store-005',
    storeName: '三里屯店',
    city: '北京',
    consultationCount: 172,
    transactionCount: 98,
    conversionRate: 0.57,
    startRate: 0.94,
    completionRate: 0.91,
    avgTransactionAmount: 3850,
    totalRevenue: 377300,
    riskCount: 0,
  },
];

export const priceComparisonData: PriceComparison[] = [
  { id: 'price-001', packageName: '单次体验', storeA: 1280, storeB: 1380, storeC: 1180, storeD: 1280, storeE: 1480 },
  { id: 'price-002', packageName: '三次卡', storeA: 3280, storeB: 3580, storeC: 3080, storeD: 3280, storeE: 3880 },
  { id: 'price-003', packageName: '五次卡', storeA: 4980, storeB: 5280, storeC: 4680, storeD: 4980, storeE: 5680 },
  { id: 'price-004', packageName: '联合项目', storeA: 6880, storeB: 7280, storeC: 6480, storeD: 6880, storeE: 7880 },
];

export const exportHistory: ExportHistory[] = [
  {
    id: 'exp-001',
    name: '2026年6月门店对比表',
    type: 'comparison',
    format: 'xlsx',
    size: '2.4 MB',
    exportedBy: '张经理',
    exportedAt: '2026-06-20 14:30:00',
    status: 'completed',
  },
  {
    id: 'exp-002',
    name: '北京朝阳店第25周周报',
    type: 'weekly',
    format: 'pdf',
    size: '1.8 MB',
    exportedBy: '张经理',
    exportedAt: '2026-06-19 10:15:00',
    status: 'completed',
  },
  {
    id: 'exp-003',
    name: '上海浦东店第25周周报',
    type: 'weekly',
    format: 'xlsx',
    size: '1.2 MB',
    exportedBy: '李经理',
    exportedAt: '2026-06-19 09:45:00',
    status: 'completed',
  },
  {
    id: 'exp-004',
    name: '5月客户分层分析报告',
    type: 'customer',
    format: 'xlsx',
    size: '3.1 MB',
    exportedBy: '张经理',
    exportedAt: '2026-06-01 16:20:00',
    status: 'completed',
  },
  {
    id: 'exp-005',
    name: '风险预警处理记录',
    type: 'risk',
    format: 'xlsx',
    size: '0.9 MB',
    exportedBy: '王经理',
    exportedAt: '2026-05-28 11:30:00',
    status: 'completed',
  },
  {
    id: 'exp-006',
    name: '6月客户分层分析报告',
    type: 'customer',
    format: 'xlsx',
    size: '2.8 MB',
    exportedBy: '李经理',
    exportedAt: '2026-06-25 15:10:00',
    status: 'pending',
  },
];


