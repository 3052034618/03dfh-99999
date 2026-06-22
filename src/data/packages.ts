import type { Package, AppointmentException } from '@/types';

export const packages: Package[] = [
  {
    id: 'pkg-001',
    name: '光子嫩肤单次体验',
    type: 'single',
    price: 1280,
    originalPrice: 1980,
    salesCount: 156,
    revenue: 199680,
    completionRate: 0.92,
    avgCustomerSatisfaction: 4.6,
  },
  {
    id: 'pkg-002',
    name: '光子嫩肤三次卡',
    type: 'triple',
    price: 3280,
    originalPrice: 5940,
    salesCount: 98,
    revenue: 321440,
    completionRate: 0.78,
    avgCustomerSatisfaction: 4.8,
  },
  {
    id: 'pkg-003',
    name: '光子嫩肤五次卡',
    type: 'five',
    price: 4980,
    originalPrice: 9900,
    salesCount: 76,
    revenue: 378480,
    completionRate: 0.65,
    avgCustomerSatisfaction: 4.7,
  },
  {
    id: 'pkg-004',
    name: '光子嫩肤+水光针联合项目',
    type: 'combined',
    price: 3980,
    originalPrice: 5960,
    salesCount: 67,
    revenue: 266660,
    completionRate: 0.85,
    avgCustomerSatisfaction: 4.9,
  },
  {
    id: 'pkg-005',
    name: '光子嫩肤+微针联合项目',
    type: 'combined',
    price: 4580,
    originalPrice: 6960,
    salesCount: 45,
    revenue: 206100,
    completionRate: 0.82,
    avgCustomerSatisfaction: 4.7,
  },
];

const customerNames = ['王女士', '李女士', '张女士', '刘女士', '陈女士', '杨女士', '赵女士', '黄女士', '周女士', '吴女士',
  '郑女士', '孙女士', '马女士', '朱女士', '胡女士', '林女士', '郭女士', '何女士', '高女士', '罗女士'];

const packageNames = ['光子嫩肤单次体验', '光子嫩肤三次卡', '光子嫩肤五次卡', '光子嫩肤+水光针联合项目'];

const consultants = ['李顾问', '王顾问', '张顾问', '刘顾问', '陈顾问'];

export const appointmentExceptions: AppointmentException[] = Array.from({ length: 25 }, (_, i) => {
  const type = ['missed', 'rescheduled', 'overdue'][Math.floor(Math.random() * 3)] as 'missed' | 'rescheduled' | 'overdue';
  const storeId = `store-00${Math.floor(Math.random() * 5) + 1}`;
  const storeNames = ['北京朝阳店', '上海浦东店', '广州天河店', '深圳南山店', '杭州西湖店'];
  
  const apptDate = new Date();
  apptDate.setDate(apptDate.getDate() - Math.floor(Math.random() * 14));
  
  return {
    id: `apt-${String(i + 1).padStart(3, '0')}`,
    customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
    phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    storeId,
    storeName: storeNames[parseInt(storeId.split('-')[1]) - 1],
    type,
    appointmentDate: apptDate.toISOString().split('T')[0],
    actualDate: type === 'rescheduled' ? new Date(apptDate.getTime() + 86400000 * Math.ceil(Math.random() * 7)).toISOString().split('T')[0] : undefined,
    daysOverdue: type === 'overdue' ? Math.floor(Math.random() * 21) + 1 : undefined,
    packageName: packageNames[Math.floor(Math.random() * packageNames.length)],
    status: ['pending', 'followed', 'resolved'][Math.floor(Math.random() * 3)] as 'pending' | 'followed' | 'resolved',
    consultantName: consultants[Math.floor(Math.random() * consultants.length)],
  };
});

export const funnelData = [
  { name: '咨询', value: 1360, rate: 1 },
  { name: '面诊', value: 1088, rate: 0.8 },
  { name: '成交', value: 762, rate: 0.7 },
  { name: '开疗', value: 610, rate: 0.8 },
  { name: '完疗', value: 518, rate: 0.85 },
];
