import type { Doctor, Consultant, ChurnReason } from '@/types';

const doctorNames = ['张明', '李华', '王芳', '刘伟', '陈静', '杨敏', '赵强', '黄丽', '周杰', '吴涛'];
const titles = ['主治医师', '副主任医师', '主任医师', '皮肤美容科医师'];
const specialties = ['光子嫩肤', '祛斑治疗', '敏感肌修复', '抗衰治疗', '综合皮肤管理'];

export const doctors: Doctor[] = doctorNames.map((name, i) => {
  const planCount = 80 + Math.floor(Math.random() * 120);
  const satisfactionScore = 4.2 + Math.random() * 0.7;
  const abnormalFeedbackRate = 0.02 + Math.random() * 0.08;
  
  return {
    id: `doc-${String(i + 1).padStart(3, '0')}`,
    name,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    storeId: `store-00${(i % 5) + 1}`,
    storeName: ['北京朝阳店', '上海浦东店', '广州天河店', '深圳南山店', '杭州西湖店'][i % 5],
    title: titles[i % titles.length],
    specialty: specialties[i % specialties.length],
    planCount,
    satisfactionScore,
    abnormalFeedbackRate,
    patientCount: 150 + Math.floor(Math.random() * 200),
    avgTreatmentTime: 25 + Math.floor(Math.random() * 15),
    ranking: i + 1,
  };
}).sort((a, b) => b.satisfactionScore - a.satisfactionScore).map((doc, i) => ({ ...doc, ranking: i + 1 }));

const consultantNames = ['李雯', '王婷', '张雪', '刘倩', '陈娜', '杨静', '赵丽', '黄敏', '周颖', '吴思'];

export const churnReasons: ChurnReason[] = [
  { reason: '效果不满意', count: 45, percentage: 0.30 },
  { reason: '价格敏感', count: 38, percentage: 0.25 },
  { reason: '服务体验差', count: 23, percentage: 0.15 },
  { reason: '距离较远', count: 18, percentage: 0.12 },
  { reason: '转其他机构', count: 15, percentage: 0.10 },
  { reason: '个人原因', count: 12, percentage: 0.08 },
];

export const consultants: Consultant[] = consultantNames.map((name, i) => ({
  id: `csl-${String(i + 1).padStart(3, '0')}`,
  name,
  storeId: `store-00${(i % 5) + 1}`,
  storeName: ['北京朝阳店', '上海浦东店', '广州天河店', '深圳南山店', '杭州西湖店'][i % 5],
  followUpCompleteRate: 0.75 + Math.random() * 0.2,
  renewalFollowRate: 0.55 + Math.random() * 0.25,
  totalCustomers: 120 + Math.floor(Math.random() * 80),
  activeCustomers: 80 + Math.floor(Math.random() * 60),
  churnReasons,
}));
