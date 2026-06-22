import { useMemo } from 'react';
import {
  Users,
  Handshake,
  Activity,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import { coreMetrics, trendData } from '@/data/metrics';
import { useAppStore } from '@/store/appStore';
import { formatNumber, formatCurrency, formatPercent } from '@/utils/format';
import type { CoreMetrics } from '@/types';

export default function Overview() {
  const { currentStoreId } = useAppStore();

  const filteredMetrics = useMemo(() => {
    if (!currentStoreId) return coreMetrics;
    return coreMetrics.filter(m => m.storeId === currentStoreId);
  }, [currentStoreId]);

  const totals = useMemo(() => {
    return filteredMetrics.reduce(
      (acc, m) => ({
        consultation: acc.consultation + m.consultationCount,
        deal: acc.deal + m.dealCount,
        start: acc.start + m.startTreatmentCount,
        complete: acc.complete + m.completeTreatmentCount,
        revenue: acc.revenue + m.revenue,
      }),
      { consultation: 0, deal: 0, start: 0, complete: 0, revenue: 0 }
    );
  }, [filteredMetrics]);

  const overallRates = useMemo(() => ({
    dealRate: totals.deal / totals.consultation,
    startRate: totals.start / totals.deal,
    completeRate: totals.complete / totals.start,
  }), [totals]);

  const storeCompareData = useMemo(() => {
    return filteredMetrics.map(m => ({
      ...m,
      storeName: m.storeName,
      consultationCount: m.consultationCount,
      dealCount: m.dealCount,
      dealRate: m.dealRate,
      startRate: m.startRate,
      completeRate: m.completeRate,
      revenue: m.revenue,
    }));
  }, [filteredMetrics]);

  const chartLines = [
    { key: 'consultationCount', name: '咨询量', color: '#165DFF' },
    { key: 'dealCount', name: '成交量', color: '#00B42A' },
    { key: 'startTreatmentCount', name: '开疗数', color: '#FF7D00' },
    { key: 'completeTreatmentCount', name: '完疗数', color: '#722ED1' },
  ];

  const columns = [
    { key: 'storeName', title: '门店', sortable: true },
    { key: 'consultationCount', title: '咨询量', sortable: true },
    { key: 'dealCount', title: '成交量', sortable: true },
    {
      key: 'dealRate',
      title: '成交率',
      sortable: true,
      render: (value: number) => (
        <span className={value >= 0.6 ? 'text-success-600' : value >= 0.5 ? 'text-warning-600' : 'text-danger-600'}>
          {formatPercent(value)}
        </span>
      ),
    },
    {
      key: 'startRate',
      title: '开疗率',
      sortable: true,
      render: (value: number) => (
        <span className={value >= 0.8 ? 'text-success-600' : value >= 0.7 ? 'text-warning-600' : 'text-danger-600'}>
          {formatPercent(value)}
        </span>
      ),
    },
    {
      key: 'completeRate',
      title: '完疗率',
      sortable: true,
      render: (value: number) => (
        <span className={value >= 0.85 ? 'text-success-600' : value >= 0.75 ? 'text-warning-600' : 'text-danger-600'}>
          {formatPercent(value)}
        </span>
      ),
    },
    {
      key: 'revenue',
      title: '营收',
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'trend',
      title: '趋势',
      render: (_: unknown, row: CoreMetrics) => (
        <div className="flex items-center gap-1">
          {Math.random() > 0.3 ? (
            <><ArrowUpRight className="w-4 h-4 text-success-500" /><span className="text-sm text-success-500">{(Math.random() * 20).toFixed(1)}%</span></>
          ) : (
            <><ArrowDownRight className="w-4 h-4 text-danger-500" /><span className="text-sm text-danger-500">{(Math.random() * 10).toFixed(1)}%</span></>
          )}
        </div>
      ),
    },
  ] as Column<CoreMetrics>[];

  const revenueBarData = useMemo(() => {
    return filteredMetrics.map(m => ({
      name: m.storeName?.replace('店', '') || '',
      营收: m.revenue / 10000,
      color: '#165DFF',
    }));
  }, [filteredMetrics]);

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="咨询量"
          value={formatNumber(totals.consultation)}
          icon={Users}
          color="blue"
          trend={{ value: 0.125, isPositive: true }}
          subtitle="本月累计"
        />
        <MetricCard
          title="成交量"
          value={formatNumber(totals.deal)}
          icon={Handshake}
          color="green"
          trend={{ value: 0.083, isPositive: true }}
          subtitle={`成交率 ${formatPercent(overallRates.dealRate)}`}
        />
        <MetricCard
          title="开疗率"
          value={formatPercent(overallRates.startRate)}
          icon={Activity}
          color="orange"
          trend={{ value: 0.021, isPositive: true }}
          subtitle={`开疗 ${totals.start} 人`}
        />
        <MetricCard
          title="完疗率"
          value={formatPercent(overallRates.completeRate)}
          icon={CheckCircle2}
          color="purple"
          trend={{ value: -0.015, isPositive: false }}
          subtitle={`完疗 ${totals.complete} 人`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">核心指标趋势</h3>
              <p className="text-sm text-neutral-400 mt-1">近30天数据变化</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-500" />
              <span className="text-sm text-primary-500 font-medium">上升趋势</span>
            </div>
          </div>
          <LineChart data={trendData} xKey="date" lines={chartLines} height={320} />
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">门店营收</h3>
              <p className="text-sm text-neutral-400 mt-1">单位：万元</p>
            </div>
            <DollarSign className="w-5 h-5 text-success-500" />
          </div>
          <BarChart
            data={revenueBarData}
            xKey="name"
            bars={[{ key: '营收', name: '营收(万元)', color: '#165DFF' }]}
            height={320}
            showLegend={false}
          />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">门店对比</h3>
            <p className="text-sm text-neutral-400 mt-1">各门店核心运营指标横向对比</p>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={storeCompareData}
          rowKey="storeId"
          pageSize={10}
        />
      </div>
    </div>
  );
}
