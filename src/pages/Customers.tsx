import { useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Heart,
  Sparkles,
  Target,
  TrendingUp,
  Filter,
  Download,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import PieChart from '@/components/charts/PieChart';
import BarChart from '@/components/charts/BarChart';
import ScatterChart from '@/components/charts/ScatterChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import {
  customers,
  customerTypeDistribution,
  valueLevelDistribution,
  ageDistribution,
  valueMatrixData,
} from '@/data/customers';
import { useAppStore } from '@/store/appStore';
import {
  formatCurrency,
  formatDate,
  formatPhone,
  getCustomerTypeLabel,
  getValueLevelLabel,
} from '@/utils/format';
import { exportToExcel } from '@/utils/export';
import type { CustomerSegment, CustomerType, ValueLevel } from '@/types';

export default function Customers() {
  const { currentStoreId } = useAppStore();
  const [typeFilter, setTypeFilter] = useState<CustomerType | 'all'>('all');
  const [valueFilter, setValueFilter] = useState<ValueLevel | 'all'>('all');

  const filteredCustomers = useMemo(() => {
    let data = customers;
    if (currentStoreId) {
      data = data.filter(c => c.storeId === currentStoreId);
    }
    if (typeFilter !== 'all') {
      data = data.filter(c => c.type === typeFilter);
    }
    if (valueFilter !== 'all') {
      data = data.filter(c => c.valueLevel === valueFilter);
    }
    return data;
  }, [currentStoreId, typeFilter, valueFilter]);

  const stats = useMemo(() => {
    const total = filteredCustomers.length;
    const newCount = filteredCustomers.filter(c => c.type === 'new').length;
    const oldCount = filteredCustomers.filter(c => c.type === 'old').length;
    const highValue = filteredCustomers.filter(c => c.valueLevel === 'high').length;
    const churnRisk = filteredCustomers.filter(c => c.valueLevel === 'churn').length;
    const totalSpent = filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
    const avgSpent = total > 0 ? totalSpent / total : 0;

    return { total, newCount, oldCount, highValue, churnRisk, totalSpent, avgSpent };
  }, [filteredCustomers]);

  const columns = [
    {
      key: 'name',
      title: '客户姓名',
      sortable: true,
    },
    {
      key: 'phone',
      title: '联系电话',
      render: (value: string) => formatPhone(value),
    },
    { key: 'age', title: '年龄', sortable: true },
    {
      key: 'type',
      title: '客户类型',
      sortable: true,
      render: (value: string) => (
        <span className={`badge ${
          value === 'new' ? 'badge-success' :
          value === 'old' ? 'badge-neutral' :
          value === 'sensitive' ? 'badge-warning' :
          value === 'spot' ? 'badge-danger' : 'badge-neutral'
        }`}>
          {getCustomerTypeLabel(value)}
        </span>
      ),
    },
    {
      key: 'valueLevel',
      title: '价值等级',
      sortable: true,
      render: (value: string) => {
        const colors: Record<string, string> = {
          high: 'bg-blue-50 text-blue-600',
          potential: 'bg-green-50 text-green-600',
          maintain: 'bg-orange-50 text-orange-600',
          churn: 'bg-red-50 text-red-600',
        };
        return <span className={`badge ${colors[value] || 'badge-neutral'}`}>{getValueLevelLabel(value)}</span>;
      },
    },
    {
      key: 'totalSpent',
      title: '累计消费',
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'visitCount',
      title: '到店次数',
      sortable: true,
    },
    {
      key: 'avgSpendPerVisit',
      title: '客单价',
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'lastVisitDate',
      title: '最近到店',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    { key: 'storeName', title: '所属门店' },
  ] as Column<CustomerSegment>[];

  const handleExport = () => {
    exportToExcel(
      filteredCustomers,
      '客户分层分析表',
      [
        { key: 'name', title: '客户姓名' },
        { key: 'phone', title: '联系电话' },
        { key: 'age', title: '年龄' },
        { key: 'type', title: '客户类型' },
        { key: 'valueLevel', title: '价值等级' },
        { key: 'totalSpent', title: '累计消费' },
        { key: 'visitCount', title: '到店次数' },
        { key: 'avgSpendPerVisit', title: '客单价' },
        { key: 'firstVisitDate', title: '首次到店' },
        { key: 'lastVisitDate', title: '最近到店' },
      ]
    );
  };

  const typeFilters: Array<{ key: CustomerType | 'all'; label: string; icon: typeof Users }> = [
    { key: 'all', label: '全部', icon: Users },
    { key: 'new', label: '新客', icon: Sparkles },
    { key: 'old', label: '老客', icon: UserCheck },
    { key: 'sensitive', label: '敏感肌', icon: Heart },
    { key: 'spot', label: '祛斑诉求', icon: Target },
    { key: 'rejuvenation', label: '嫩肤诉求', icon: Sparkles },
    { key: 'antiaging', label: '抗衰诉求', icon: TrendingUp },
  ];

  const valueFilters: Array<{ key: ValueLevel | 'all'; label: string; color: string }> = [
    { key: 'all', label: '全部', color: 'bg-neutral-500' },
    { key: 'high', label: '高价值', color: 'bg-primary-500' },
    { key: 'potential', label: '潜力', color: 'bg-success-500' },
    { key: 'maintain', label: '维持', color: 'bg-warning-500' },
    { key: 'churn', label: '流失风险', color: 'bg-danger-500' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="客户总数"
          value={stats.total.toString()}
          icon={Users}
          color="blue"
          subtitle="当前筛选条件"
        />
        <MetricCard
          title="高价值客户"
          value={stats.highValue.toString()}
          icon={UserCheck}
          color="green"
          subtitle={`占比 ${((stats.highValue / (stats.total || 1)) * 100).toFixed(1)}%`}
        />
        <MetricCard
          title="累计消费"
          value={formatCurrency(stats.totalSpent)}
          icon={TrendingUp}
          color="orange"
          subtitle={`客单价 ${formatCurrency(stats.avgSpent)}`}
        />
        <MetricCard
          title="流失风险"
          value={stats.churnRisk.toString()}
          icon={UserX}
          color="red"
          subtitle="需重点关注"
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-500" />
            <span className="text-sm font-medium text-neutral-700">客户类型筛选</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {typeFilters.map((filter) => {
            const Icon = filter.icon;
            return (
              <button
                key={filter.key}
                onClick={() => setTypeFilter(filter.key)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                  typeFilter === filter.key
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {filter.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-sm font-medium text-neutral-500 flex items-center gap-1 px-2">
            价值等级:
          </span>
          {valueFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setValueFilter(filter.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                valueFilter === filter.key
                  ? 'bg-neutral-700 text-white'
                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${filter.color}`} />
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">诉求类型分布</h3>
              <p className="text-sm text-neutral-400 mt-1">按客户诉求分类</p>
            </div>
            <Target className="w-5 h-5 text-primary-500" />
          </div>
          <PieChart data={customerTypeDistribution} height={280} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">价值分层分布</h3>
              <p className="text-sm text-neutral-400 mt-1">按消费能力分层</p>
            </div>
            <Sparkles className="w-5 h-5 text-success-500" />
          </div>
          <PieChart data={valueLevelDistribution} height={280} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">年龄分布</h3>
              <p className="text-sm text-neutral-400 mt-1">客户年龄段构成</p>
            </div>
            <Users className="w-5 h-5 text-warning-500" />
          </div>
          <BarChart
            data={ageDistribution}
            xKey="name"
            bars={[{ key: 'value', name: '人数', color: '#165DFF' }]}
            height={280}
            showLegend={false}
          />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">客户价值矩阵</h3>
            <p className="text-sm text-neutral-400 mt-1">消费频次 vs 客单价（气泡大小=累计消费）</p>
          </div>
        </div>
        <div className="relative">
          <div className="absolute top-4 right-4 flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary-500" />
              <span className="text-neutral-500">高价值</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-success-500" />
              <span className="text-neutral-500">潜力客户</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-warning-500" />
              <span className="text-neutral-500">维持客户</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-danger-500" />
              <span className="text-neutral-500">流失客户</span>
            </div>
          </div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs text-neutral-300 pointer-events-none">
            <div className="grid grid-cols-2 gap-32">
              <span>高价值区</span>
              <span>潜力区</span>
              <span>流失预警区</span>
              <span>维持区</span>
            </div>
          </div>
          <ScatterChart
            data={valueMatrixData as any}
            height={400}
            xAxisLabel="消费频次"
            yAxisLabel="客单价"
          />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">客户明细</h3>
            <p className="text-sm text-neutral-400 mt-1">共 {filteredCustomers.length} 位客户</p>
          </div>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" strokeWidth={1.5} />
            导出名单
          </button>
        </div>
        <DataTable
          columns={columns}
          data={filteredCustomers}
          rowKey="id"
          pageSize={10}
        />
      </div>
    </div>
  );
}
