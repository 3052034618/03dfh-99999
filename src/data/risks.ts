import type { RiskAlert } from '@/types';

const customerNames = ['王女士', '李女士', '张女士', '刘女士', '陈女士', '杨女士', '赵女士', '黄女士', '周女士', '吴女士',
  '郑女士', '孙女士', '马女士', '朱女士', '胡女士', '林女士', '郭女士', '何女士', '高女士', '罗女士'];

const riskTypes: Array<'interval' | 'complaint' | 'photo' | 'overdue' | 'abnormal'> = 
  ['interval', 'complaint', 'photo', 'overdue', 'abnormal'];

const riskLevels: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'low'];

const riskStatuses: Array<'pending' | 'handling' | 'resolved'> = ['pending', 'handling', 'resolved'];

const riskDescriptions: Record<string, string[]> = {
  interval: [
    '距上次治疗已超过45天，建议跟进客户情况',
    '治疗间隔超出正常周期，可能影响疗程效果',
    '客户预约间隔过长，需确认是否有其他顾虑',
  ],
  complaint: [
    '客户反馈术后红肿持续超过3天',
    '客户对治疗效果不满意，要求退款',
    '客户投诉服务态度问题，需及时处理',
    '客户反映治疗后皮肤干燥脱皮严重',
  ],
  photo: [
    '治疗前照片缺失，影响效果对比评估',
    '疗程中期照片未上传，档案不完整',
    '术后对比照缺失，无法评估治疗效果',
  ],
  overdue: [
    '已超期15天未进行下一次治疗',
    '预约超期未做，且无法联系到客户',
    '疗程超期30天未完成，需重点跟进',
  ],
  abnormal: [
    '客户治疗后出现异常反应，需医生评估',
    '客户反馈治疗部位有疼痛感',
    '客户皮肤出现异常色素沉着',
  ],
};

const doctorNames = ['张明', '李华', '王芳', '刘伟', '陈静'];
const handlerNames = ['张经理', '李顾问', '王院长', '刘主管'];

export const risks: RiskAlert[] = Array.from({ length: 30 }, (_, i) => {
  const type = riskTypes[Math.floor(Math.random() * riskTypes.length)];
  const level = type === 'complaint' ? (Math.random() > 0.3 ? 'high' : 'medium') :
                type === 'overdue' ? (Math.random() > 0.5 ? 'high' : 'medium') :
                riskLevels[Math.floor(Math.random() * riskLevels.length)];
  const status = level === 'high' ? (Math.random() > 0.5 ? 'handling' : 'pending') :
                 riskStatuses[Math.floor(Math.random() * riskStatuses.length)];
  const storeIdx = Math.floor(Math.random() * 5);
  
  const detectedDate = new Date();
  detectedDate.setDate(detectedDate.getDate() - Math.floor(Math.random() * 14));
  
  const descriptions = riskDescriptions[type];
  
  return {
    id: `risk-${String(i + 1).padStart(4, '0')}`,
    customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
    phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    storeId: `store-00${storeIdx + 1}`,
    storeName: ['北京朝阳店', '上海浦东店', '广州天河店', '深圳南山店', '杭州西湖店'][storeIdx],
    type,
    level,
    description: descriptions[Math.floor(Math.random() * descriptions.length)],
    detectedDate: detectedDate.toISOString().split('T')[0],
    handler: status !== 'pending' ? handlerNames[Math.floor(Math.random() * handlerNames.length)] : undefined,
    handleDate: status !== 'pending' ? new Date(detectedDate.getTime() + 86400000 * Math.ceil(Math.random() * 3)).toISOString().split('T')[0] : undefined,
    handleResult: status === 'resolved' ? '已与客户沟通，问题已解决，客户表示满意' : undefined,
    status,
    doctorName: doctorNames[Math.floor(Math.random() * doctorNames.length)],
    daysSinceDetected: Math.floor((new Date().getTime() - detectedDate.getTime()) / 86400000),
  };
});

export const riskTypeStats = [
  { name: '治疗间隔过长', value: risks.filter(r => r.type === 'interval').length, color: '#FF7D00' },
  { name: '术后投诉', value: risks.filter(r => r.type === 'complaint').length, color: '#F53F3F' },
  { name: '照片缺失', value: risks.filter(r => r.type === 'photo').length, color: '#165DFF' },
  { name: '超期未治疗', value: risks.filter(r => r.type === 'overdue').length, color: '#FF7D00' },
  { name: '异常反馈', value: risks.filter(r => r.type === 'abnormal').length, color: '#722ED1' },
];

export const riskLevelStats = [
  { name: '高风险', value: risks.filter(r => r.level === 'high').length, color: '#F53F3F' },
  { name: '中风险', value: risks.filter(r => r.level === 'medium').length, color: '#FF7D00' },
  { name: '低风险', value: risks.filter(r => r.level === 'low').length, color: '#00B42A' },
];

export const riskStatusStats = [
  { name: '待处理', value: risks.filter(r => r.status === 'pending').length, color: '#F53F3F' },
  { name: '处理中', value: risks.filter(r => r.status === 'handling').length, color: '#FF7D00' },
  { name: '已解决', value: risks.filter(r => r.status === 'resolved').length, color: '#00B42A' },
];
