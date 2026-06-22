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

  const packagePerformanceData = useMemo(() => {
    return packages.map(p => ({
      name: getPackageTypeLabel(p.type),
      销量: p.salesCount,
      营收: p.revenue / 10000,
      完疗率: p.completionRate * 100,
    }));
  }, []);

  const packageComparisonData = useMemo(() => {
    return packages.map(p => ({
      name: getPackageTypeLabel(p.type),
      原价: p.originalPrice,
      现价: p.price,
      color: p.type === 'single' ? '#165DFF' : p.type === 'triple' ? '#00B42A' : p.type === 'five' ? '#FF7D00' : '#722ED1',
    }));
  }, []);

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

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">套餐表现对比</h3>
              <p className="text-sm text-neutral-400 mt-1">各类型套餐销量、营收、完疗率</p>
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="flex gap-2 mb-4">
              {['销量', '营收', '完疗率'].map((metric) => (
                <span key={metric} className="badge badge-neutral">
                  {metric}
                </span>
              ))}
            </div>
          </div>
          <BarChart
            data={packagePerformanceData}
            xKey="name"
            bars={[
              { key: '销量', name: '销量', color: '#165DFF' },
            ]}
            height={350}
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
          data={packageComparisonData}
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
