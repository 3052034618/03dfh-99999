import { useMemo, useState } from 'react';
import {
  Funnel as FunnelIcon,
  Package,
  CalendarX,
  DollarSign,
  Users,
  Star,
  Download,
  Phone,
  TrendingUp,
  Percent,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import FunnelChart from '@/components/charts/FunnelChart';
import BarChart from '@/components/charts/BarChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import MetricCard from '@/components/cards/MetricCard';
import { funnelData, packages, appointmentExceptions } from '@/data/packages';
import { useAppStore } from '@/store/appStore';
import {
  formatCurrency,
  formatPercent,
  formatDate,
  formatPhone,
  getAppointmentTypeLabel,
  getPackageTypeLabel,
} from '@/utils/format';
import { exportToExcel } from '@/utils/export';
import type { AppointmentException } from '@/types';

export default function Funnel() {
  const { currentStoreId } = useAppStore();
  const [activeTab, setActiveTab] = useState<'missed' | 'rescheduled' | 'overdue' | 'all'>('all');
  const [packageMetric, setPackageMetric] = useState<'sales' | 'revenue' | 'completion' | 'satisfaction' | 'price'>('sales');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const filteredExceptions = useMemo(() => {
    let data = appointmentExceptions;
    if (currentStoreId) {
      data = data.filter(e => e.storeId === currentStoreId);
    }
    if (activeTab !== 'all') {
      data = data.filter(e => e.type === activeTab);
    }
    return data;
  }, [currentStoreId, activeTab]);

  const packageMetrics = useMemo(() => {
    return packages.map(p => ({
      name: getPackageTypeLabel(p.type),
      type: p.type,
      销量: p.salesCount,
      营收: p.revenue,
      完疗率: Math.round(p.completionRate * 100),
      满意度: p.avgCustomerSatisfaction,
      价格: p.price,
      原价: p.originalPrice,
      折扣: `${(p.price / p.originalPrice * 10).toFixed(1)}折`,
    }));
  }, []);

  const sortedPackages = useMemo(() => {
    const metricKey = {
      sales: '销量',
      revenue: '营收',
      completion: '完疗率',
      satisfaction: '满意度',
      price: '价格',
    }[packageMetric];
    
    return [...packageMetrics].sort((a, b) => {
      const aVal = a[metricKey as keyof typeof a] as number;
      const bVal = b[metricKey as keyof typeof b] as number;
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });
  }, [packageMetrics, packageMetric, sortOrder]);

  const chartData = useMemo(() => {
    const metricKey = {
      sales: '销量',
      revenue: '营收',
      completion: '完疗率',
      satisfaction: '满意度',
      price: '价格',
    }[packageMetric];
    
    const colorMap: Record<string, string> = {
      single: '#165DFF',
      triple: '#00B42A',
      five: '#FF7D00',
      combined: '#722ED1',
    };
    
    return sortedPackages.map(p => ({
      name: p.name,
      [metricKey]: p[metricKey as keyof typeof p],
      color: colorMap[p.type] || '#165DFF',
    }));
  }, [sortedPackages, packageMetric]);

  const metricOptions = [
    { key: 'sales', label: '销量', icon: Package, unit: '份' },
    { key: 'revenue', label: '营收', icon: DollarSign, unit: '元' },
    { key: 'completion', label: '完疗率', icon: Percent, unit: '%' },
    { key: 'satisfaction', label: '满意度', icon: Star, unit: '分' },
    { key: 'price', label: '价格', icon: TrendingUp, unit: '元' },
  ];

  const exceptionColumns = [
    { key: 'customerName', title: '客户姓名', sortable: true },
    {
      key: 'phone',
      title: '联系电话',
      render: (value: string) => formatPhone(value),
    },
    {
      key: 'type',
      title: '异常类型',
      sortable: true,
      render: (value: string) => {
        const badgeClass = value === 'missed' ? 'badge-danger' : value === 'rescheduled' ? 'badge-warning' : 'badge-danger';
        return <span className={`badge ${badgeClass}`}>{getAppointmentTypeLabel(value)}</span>;
      },
    },
    {
      key: 'appointmentDate',
      title: '预约日期',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'daysOverdue',
      title: '超期天数',
      sortable: true,
      render: (value?: number) => value ? `${value}天` : '-',
    },
    { key: 'packageName', title: '套餐名称' },
    { key: 'consultantName', title: '跟进顾问' },
    {
      key: 'status',
      title: '状态',
      sortable: true,
      render: (value: string) => {
        const badgeClass = value === 'pending' ? 'badge-warning' : value === 'followed' ? 'badge-neutral' : 'badge-success';
        const label = value === 'pending' ? '待跟进' : value === 'followed' ? '跟进中' : '已解决';
        return <span className={`badge ${badgeClass}`}>{label}</span>;
      },
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: unknown, row: AppointmentException) => (
        <div className="flex items-center gap-1">
          <button className="p-1.5 text-neutral-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors">
            <Phone className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      ),
    },
  ] as Column<AppointmentException>[];

  const totalRevenue = packages.reduce((sum, p) => sum + p.revenue, 0);
  const totalSales = packages.reduce((sum, p) => sum + p.salesCount, 0);
  const missedCount = appointmentExceptions.filter(e => e.type === 'missed').length;
  const overdueCount = appointmentExceptions.filter(e => e.type === 'overdue').length;

  const handleExportExceptions = () => {
    exportToExcel(
      filteredExceptions,
      '预约异常名单',
      [
        { key: 'customerName', title: '客户姓名' },
        { key: 'phone', title: '联系电话' },
        { key: 'type', title: '异常类型' },
        { key: 'appointmentDate', title: '预约日期' },
        { key: 'packageName', title: '套餐名称' },
        { key: 'consultantName', title: '跟进顾问' },
        { key: 'status', title: '状态' },
      ]
    );
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="总销量"
          value={totalSales.toString()}
          icon={Package}
          color="blue"
          trend={{ value: 0.15, isPositive: true }}
          subtitle="本月累计"
        />
        <MetricCard
          title="套餐营收"
          value={formatCurrency(totalRevenue)}
          icon={DollarSign}
          color="green"
          trend={{ value: 0.12, isPositive: true }}
          subtitle="本月累计"
        />
        <MetricCard
          title="爽约客户"
          value={missedCount.toString()}
          icon={CalendarX}
          color="orange"
          trend={{ value: -0.05, isPositive: true }}
          subtitle="较上月减少"
        />
        <MetricCard
          title="超期未做"
          value={overdueCount.toString()}
          icon={Users}
          color="red"
          trend={{ value: 0.08, isPositive: false }}
          subtitle="较上月增加"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">转化漏斗</h3>
              <p className="text-sm text-neutral-400 mt-1">咨询→面诊→成交→开疗→完疗</p>
            </div>
            <FunnelIcon className="w-5 h-5 text-primary-500" />
          </div>
          <FunnelChart data={funnelData} height={350} />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-neutral-700">套餐多维度分析</h3>
            <p className="text-sm text-neutral-400 mt-1">切换指标对比各套餐表现</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-neutral-50 rounded-lg p-1">
              {metricOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.key}
                    onClick={() => setPackageMetric(option.key as typeof packageMetric)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                      packageMetric === option.key
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-neutral-500 hover:text-neutral-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {option.label}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
              className="flex items-center gap-1.5 px-3 py-2 bg-neutral-50 hover:bg-neutral-100 rounded-lg text-sm font-medium text-neutral-600 transition-colors"
            >
              {sortOrder === 'desc' ? (
                <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <ArrowUp className="w-4 h-4" strokeWidth={1.5} />
              )}
              {sortOrder === 'desc' ? '降序' : '升序'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
          {sortedPackages.map((pkg, index) => {
            const colorMap: Record<string, string> = {
              single: 'from-blue-400 to-blue-600',
              triple: 'from-green-400 to-green-600',
              five: 'from-orange-400 to-orange-600',
              combined: 'from-purple-400 to-purple-600',
            };
            const currentMetric = {
              sales: pkg.销量,
              revenue: pkg.营收,
              completion: pkg.完疗率,
              satisfaction: pkg.满意度,
              price: pkg.价格,
            }[packageMetric];
            const currentUnit = metricOptions.find(m => m.key === packageMetric)?.unit || '';
            
            return (
              <div
                key={pkg.type}
                className="relative bg-gradient-to-br from-white to-neutral-50 rounded-2xl p-5 border border-neutral-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute top-4 left-4">
                  <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${colorMap[pkg.type]} flex items-center justify-center text-white text-xs font-bold`}>
                    {index + 1}
                  </span>
                </div>
                <div className="text-right mb-3">
                  <span className="text-xs text-neutral-400 font-medium">{pkg.name}</span>
                </div>
                <div className={`text-2xl font-bold bg-gradient-to-r ${colorMap[pkg.type]} bg-clip-text text-transparent mb-2`}>
                  {packageMetric === 'revenue' || packageMetric === 'price'
                    ? `¥${Number(currentMetric).toLocaleString()}`
                    : packageMetric === 'completion'
                    ? `${currentMetric}%`
                    : packageMetric === 'satisfaction'
                    ? `${currentMetric}分`
                    : `${currentMetric}${currentUnit}`}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">销量</span>
                    <span className="text-neutral-600 font-medium">{pkg.销量}份</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">营收</span>
                    <span className="text-neutral-600 font-medium">¥{(pkg.营收 / 10000).toFixed(1)}万</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">完疗率</span>
                    <span className={`font-medium ${
                      pkg.完疗率 >= 85 ? 'text-success-600' :
                      pkg.完疗率 >= 70 ? 'text-warning-600' : 'text-danger-600'
                    }`}>{pkg.完疗率}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">满意度</span>
                    <span className="text-neutral-600 font-medium">
                      <Star className="w-3 h-3 inline-block text-warning-500 fill-warning-500 -mt-0.5 mr-0.5" />
                      {pkg.满意度}
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-neutral-100">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400 text-xs">现价</span>
                    <span className="text-primary-600 font-bold">¥{pkg.价格.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center mt-0.5">
                    <span className="text-neutral-400 text-xs">折扣</span>
                    <span className="text-success-600 text-xs font-medium">{pkg.折扣}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-neutral-50 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-neutral-700">
              {metricOptions.find(m => m.key === packageMetric)?.label}分布
            </h4>
          </div>
          <BarChart
            data={chartData}
            xKey="name"
            bars={[
              { key: metricOptions.find(m => m.key === packageMetric)?.label || '数值', name: metricOptions.find(m => m.key === packageMetric)?.label || '数值', color: '#165DFF' },
            ]}
            height={280}
            showLegend={false}
          />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">套餐价格对比</h3>
            <p className="text-sm text-neutral-400 mt-1">原价与现价对比</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-4">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-neutral-50 rounded-xl p-4 border border-neutral-100">
              <div className="text-xs text-neutral-500 mb-1">{getPackageTypeLabel(pkg.type)}</div>
              <div className="font-serif text-xl font-bold text-neutral-700 mb-1">
                ¥{pkg.price.toLocaleString()}
              </div>
              <div className="text-xs text-neutral-400 line-through">¥{pkg.originalPrice.toLocaleString()}</div>
              <div className="mt-2">
                <div className="text-xs text-neutral-500 mb-1">满意度</div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3 h-3 ${star <= Math.round(pkg.avgCustomerSatisfaction) ? 'text-warning-500 fill-warning-500' : 'text-neutral-200'}`}
                    />
                  ))}
                  <span className="text-xs text-neutral-500 ml-1">{pkg.avgCustomerSatisfaction}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <BarChart
          data={packages.map(p => ({
            name: getPackageTypeLabel(p.type),
            原价: p.originalPrice,
            现价: p.price,
          }))}
          xKey="name"
          bars={[
            { key: '原价', name: '原价', color: '#C9CDD4' },
            { key: '现价', name: '现价', color: '#165DFF' },
          ]}
          height={250}
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">预约异常名单</h3>
            <p className="text-sm text-neutral-400 mt-1">爽约、改期、超期未做客户跟踪</p>
          </div>
          <button
            onClick={handleExportExceptions}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            导出名单
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {[
            { key: 'all', label: '全部' },
            { key: 'missed', label: '爽约' },
            { key: 'rescheduled', label: '改期' },
            { key: 'overdue', label: '超期未做' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab.key
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-1.5 py-0.5 text-xs rounded-full ${
                activeTab === tab.key ? 'bg-white/20' : 'bg-neutral-200'
              }`}>
                {tab.key === 'all' ? filteredExceptions.length :
                 filteredExceptions.filter(e => e.type === tab.key).length}
              </span>
            </button>
          ))}
        </div>

        <DataTable
          columns={exceptionColumns}
          data={filteredExceptions}
          rowKey="id"
          pageSize={10}
        />
      </div>
    </div>
  );
}
