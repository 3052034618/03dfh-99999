export const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toLocaleString('zh-CN');
};

export const formatCurrency = (amount: number): string => {
  if (amount >= 10000) {
    return '¥' + (amount / 10000).toFixed(2) + '万';
  }
  return '¥' + amount.toLocaleString('zh-CN');
};

export const formatPercent = (value: number, decimals: number = 1): string => {
  return (value * 100).toFixed(decimals) + '%';
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatShortDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatPhone = (phone: string): string => {
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3');
};

export const getRiskTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    interval: '治疗间隔过长',
    complaint: '术后投诉',
    photo: '照片缺失',
    overdue: '超期未治疗',
    abnormal: '异常反馈',
  };
  return labels[type] || type;
};

export const getRiskLevelLabel = (level: string): string => {
  const labels: Record<string, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险',
  };
  return labels[level] || level;
};

export const getRiskStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: '待处理',
    handling: '处理中',
    resolved: '已解决',
  };
  return labels[status] || status;
};

export const getAppointmentTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    missed: '爽约',
    rescheduled: '改期',
    overdue: '超期未做',
  };
  return labels[type] || type;
};

export const getCustomerTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    new: '新客',
    old: '老客',
    sensitive: '敏感肌',
    spot: '祛斑诉求',
    rejuvenation: '嫩肤诉求',
    antiaging: '抗衰诉求',
  };
  return labels[type] || type;
};

export const getValueLevelLabel = (level: string): string => {
  const labels: Record<string, string> = {
    high: '高价值',
    potential: '潜力客户',
    maintain: '维持客户',
    churn: '流失客户',
  };
  return labels[level] || level;
};

export const getPackageTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    single: '单次体验',
    triple: '三次卡',
    five: '五次卡',
    combined: '联合项目',
  };
  return labels[type] || type;
};

export const getExportTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    weekly: '运营周报',
    comparison: '门店对比表',
    customer: '客户分层分析',
    risk: '风险预警名单',
    custom: '自定义报表',
  };
  return labels[type] || type;
};

export const getExportStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    completed: '已完成',
    pending: '生成中',
    failed: '生成失败',
  };
  return labels[status] || status;
};

export const formatDateTime = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
