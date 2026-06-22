import type { CustomerSegment } from '@/types';

const customerNames = ['王女士', '李女士', '张女士', '刘女士', '陈女士', '杨女士', '赵女士', '黄女士', '周女士', '吴女士',
  '郑女士', '孙女士', '马女士', '朱女士', '胡女士', '林女士', '郭女士', '何女士', '高女士', '罗女士',
  '梁女士', '宋女士', '唐女士', '许女士', '韩女士', '冯女士', '邓女士', '曹女士', '彭女士', '曾女士'];

const customerTypes: Array<'new' | 'old' | 'sensitive' | 'spot' | 'rejuvenation' | 'antiaging'> = 
  ['new', 'old', 'sensitive', 'spot', 'rejuvenation', 'antiaging'];

const valueLevels: Array<'high' | 'potential' | 'maintain' | 'churn'> = ['high', 'potential', 'maintain', 'churn'];

export const customers: CustomerSegment[] = Array.from({ length: 50 }, (_, i) => {
  const type = customerTypes[Math.floor(Math.random() * customerTypes.length)];
  const valueLevel = valueLevels[Math.floor(Math.random() * valueLevels.length)];
  const storeIdx = Math.floor(Math.random() * 5);
  const visitCount = valueLevel === 'high' ? 8 + Math.floor(Math.random() * 15) :
                    valueLevel === 'potential' ? 4 + Math.floor(Math.random() * 6) :
                    valueLevel === 'maintain' ? 2 + Math.floor(Math.random() * 4) :
                    1 + Math.floor(Math.random() * 3);
  
  const avgSpend = type === 'antiaging' ? 4000 + Math.floor(Math.random() * 2000) :
                   type === 'spot' ? 3500 + Math.floor(Math.random() * 2000) :
                   type === 'old' ? 3800 + Math.floor(Math.random() * 1500) :
                   2500 + Math.floor(Math.random() * 1500);
  
  const lastVisit = new Date();
  lastVisit.setDate(lastVisit.getDate() - Math.floor(Math.random() * 90));
  
  const firstVisit = new Date(lastVisit);
  firstVisit.setMonth(firstVisit.getMonth() - Math.floor(Math.random() * 12) - 1);
  
  return {
    id: `cust-${String(i + 1).padStart(4, '0')}`,
    name: customerNames[i % customerNames.length] + (i >= customerNames.length ? i : ''),
    phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    storeId: `store-00${storeIdx + 1}`,
    storeName: ['北京朝阳店', '上海浦东店', '广州天河店', '深圳南山店', '杭州西湖店'][storeIdx],
    type,
    age: 25 + Math.floor(Math.random() * 30),
    gender: 'female',
    totalSpent: visitCount * avgSpend,
    visitCount,
    lastVisitDate: lastVisit.toISOString().split('T')[0],
    firstVisitDate: firstVisit.toISOString().split('T')[0],
    valueLevel,
    avgSpendPerVisit: avgSpend,
  };
});

export const customerTypeDistribution = [
  { name: '新客', value: Math.floor(customers.filter(c => c.type === 'new').length) },
  { name: '老客', value: Math.floor(customers.filter(c => c.type === 'old').length) },
  { name: '敏感肌', value: Math.floor(customers.filter(c => c.type === 'sensitive').length) },
  { name: '祛斑诉求', value: Math.floor(customers.filter(c => c.type === 'spot').length) },
  { name: '嫩肤诉求', value: Math.floor(customers.filter(c => c.type === 'rejuvenation').length) },
  { name: '抗衰诉求', value: Math.floor(customers.filter(c => c.type === 'antiaging').length) },
];

export const valueLevelDistribution = [
  { name: '高价值', value: customers.filter(c => c.valueLevel === 'high').length, color: '#165DFF' },
  { name: '潜力客户', value: customers.filter(c => c.valueLevel === 'potential').length, color: '#00B42A' },
  { name: '维持客户', value: customers.filter(c => c.valueLevel === 'maintain').length, color: '#FF7D00' },
  { name: '流失客户', value: customers.filter(c => c.valueLevel === 'churn').length, color: '#F53F3F' },
];

export const ageDistribution = [
  { name: '25岁以下', value: customers.filter(c => c.age < 25).length },
  { name: '26-30岁', value: customers.filter(c => c.age >= 26 && c.age <= 30).length },
  { name: '31-35岁', value: customers.filter(c => c.age >= 31 && c.age <= 35).length },
  { name: '36-40岁', value: customers.filter(c => c.age >= 36 && c.age <= 40).length },
  { name: '41岁以上', value: customers.filter(c => c.age > 40).length },
];

export const valueMatrixData = customers.map(c => ({
  x: c.visitCount,
  y: c.avgSpendPerVisit,
  z: c.totalSpent / 1000,
  name: c.name,
  valueLevel: c.valueLevel,
}));
