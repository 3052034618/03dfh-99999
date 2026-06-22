import { useMemo, useState } from 'react';
import {
  Users,
  Handshake,
  Activity,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  XCircle,
  Building2,
  AlertTriangle,
  Stethoscope,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import { coreMetrics, trendData } from '@/data/metrics';
import { useAppStore } from '@/store/appStore';
import { formatNumber, formatCurrency, formatPercent } from '@/utils/format';
import type { CoreMetrics } from '@/types';

interface StoreDetail extends CoreMetrics {
  doctorCount: number;
  consultantCount: number;
  riskCount: number;
  avgTransactionAmount: number;
  packageDistribution: Array<{ name: string; value: number }>;
  hourlyDistribution: Array<{ time: string; count: number }>;
  weeklyTrend: Array<{ date: string; consultation: number; deal: number; complete: number }>;
}

export default function Overview() {
  const { currentStoreId } = useAppStore();
  const [selectedStore, setSelectedStore] = useState<StoreDetail | null>(null);

  const filteredMetrics = useMemo(() => {
    if (!currentStoreId) return coreMetrics;
    return coreMetrics.filter(m => m.storeId === currentStoreId);
  }, [currentStoreId]);

  const generateStoreDetail = (store: CoreMetrics): StoreDetail => {
    const packageDistribution = [
      { name: '单次体验', value: Math.floor(store.dealCount * 0.35) },
      { name: '三次卡', value: Math.floor(store.dealCount * 0.28) },
      { name: '五次卡', value: Math.floor(store.dealCount * 0.22) },
      { name: '联合项目', value: Math.floor(store.dealCount * 0.15) },
    ];

    const hourlyDistribution = [
      { time: '10:00', count: Math.floor(Math.random() * 5) + 3 },
      { time: '11:00', count: Math.floor(Math.random() * 6) + 4 },
      { time: '12:00', count: Math.floor(Math.random() * 4) + 2 },
      { time: '13:00', count: Math.floor(Math.random() * 5) + 3 },
      { time: '14:00', count: Math.floor(Math.random() * 7) + 5 },
      { time: '15:00', count: Math.floor(Math.random() * 8) + 6 },
      { time: '16:00', count: Math.floor(Math.random() * 7) + 5 },
      { time: '17:00', count: Math.floor(Math.random() * 6) + 4 },
      { time: '18:00', count: Math.floor(Math.random() * 5) + 3 },
    ];

    const weeklyTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        consultation: Math.floor(Math.random() * 20) + 10,
        deal: Math.floor(Math.random() * 15) + 5,
        complete: Math.floor(Math.random() * 12) + 3,
      };
    });

    return {
      ...store,
      doctorCount: Math.floor(Math.random() * 4) + 4,
      consultantCount: Math.floor(Math.random() * 4) + 5,
      riskCount: Math.floor(Math.random() * 5),
      avgTransactionAmount: Math.floor(store.revenue / store.dealCount),
      packageDistribution,
      hourlyDistribution,
      weeklyTrend,
    };
  };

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
    {
      key: 'storeName',
      title: '门店',
      sortable: true,
      render: (value: string, row: CoreMetrics) => (
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedStore(generateStoreDetail(row)); }}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium hover:underline"
        >
          <Building2 className="w-4 h-4" />
          {value}
        </button>
      ),
    },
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

      {selectedStore && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-slide-up m-4">
            <div className="p-6 border-b border-neutral-100 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-neutral-700">
                        {selectedStore.storeName}
                      </h3>
                      <p className="text-sm text-neutral-400">门店经营详情</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStore(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm font-medium">咨询量</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-700">
                    {selectedStore.consultationCount}
                  </div>
                  <div className="text-xs text-blue-500 mt-1">
                    成交率 {(selectedStore.dealRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-600 mb-2">
                    <Handshake className="w-4 h-4" />
                    <span className="text-sm font-medium">成交量</span>
                  </div>
                  <div className="text-2xl font-bold text-green-700">
                    {selectedStore.dealCount}
                  </div>
                  <div className="text-xs text-green-500 mt-1">
                    开疗率 {(selectedStore.startRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-orange-600 mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-sm font-medium">完疗数</span>
                  </div>
                  <div className="text-2xl font-bold text-orange-700">
                    {selectedStore.completeTreatmentCount}
                  </div>
                  <div className="text-xs text-orange-500 mt-1">
                    完疗率 {(selectedStore.completeRate * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-purple-600 mb-2">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-sm font-medium">总营收</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-700">
                    ¥{(selectedStore.revenue / 10000).toFixed(1)}万
                  </div>
                  <div className="text-xs text-purple-500 mt-1">
                    客单价 ¥{selectedStore.avgTransactionAmount}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-neutral-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Stethoscope className="w-4 h-4 text-primary-500" />
                    <span className="text-sm font-medium text-neutral-700">医生团队</span>
                  </div>
                  <div className="text-2xl font-bold text-neutral-700 mb-1">
                    {selectedStore.doctorCount} 人
                  </div>
                  <div className="text-xs text-neutral-400">
                    主治医师 {Math.floor(selectedStore.doctorCount * 0.6)} 人
                  </div>
                </div>
                <div className="bg-neutral-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck className="w-4 h-4 text-success-500" />
                    <span className="text-sm font-medium text-neutral-700">顾问团队</span>
                  </div>
                  <div className="text-2xl font-bold text-neutral-700 mb-1">
                    {selectedStore.consultantCount} 人
                  </div>
                  <div className="text-xs text-neutral-400">
                    人均跟进 {Math.floor(selectedStore.consultationCount / selectedStore.consultantCount)} 客
                  </div>
                </div>
                <div className="bg-neutral-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                    <span className="text-sm font-medium text-neutral-700">风险预警</span>
                  </div>
                  <div className={`text-2xl font-bold mb-1 ${
                    selectedStore.riskCount === 0 ? 'text-success-600' :
                    selectedStore.riskCount <= 2 ? 'text-warning-600' : 'text-danger-600'
                  }`}>
                    {selectedStore.riskCount} 条
                  </div>
                  <div className="text-xs text-neutral-400">
                    {selectedStore.riskCount === 0 ? '运营健康' : '需重点关注'}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-primary-50 via-success-50 to-warning-50 rounded-xl p-5">
                <div className="text-sm font-medium text-neutral-700 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-500" />
                  转化漏斗全景
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-lg shadow-lg mx-auto mb-2">
                      {selectedStore.consultationCount}
                    </div>
                    <div className="text-xs text-neutral-500">咨询</div>
                  </div>
                  <div className="flex-1 h-0.5 bg-gradient-to-r from-primary-300 to-success-300 mx-2">
                    <div className="text-xs text-center -mt-5 text-neutral-400">
                      {(selectedStore.dealRate * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-success-500 flex items-center justify-center text-white font-bold shadow-lg mx-auto mb-2">
                      {selectedStore.dealCount}
                    </div>
                    <div className="text-xs text-neutral-500">成交</div>
                  </div>
                  <div className="flex-1 h-0.5 bg-gradient-to-r from-success-300 to-warning-300 mx-2">
                    <div className="text-xs text-center -mt-5 text-neutral-400">
                      {(selectedStore.startRate * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-warning-500 flex items-center justify-center text-white font-bold shadow-lg mx-auto mb-2">
                      {selectedStore.startTreatmentCount}
                    </div>
                    <div className="text-xs text-neutral-500">开疗</div>
                  </div>
                  <div className="flex-1 h-0.5 bg-gradient-to-r from-warning-300 to-purple-300 mx-2">
                    <div className="text-xs text-center -mt-5 text-neutral-400">
                      {(selectedStore.completeRate * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold shadow-lg mx-auto mb-2">
                      {selectedStore.completeTreatmentCount}
                    </div>
                    <div className="text-xs text-neutral-500">完疗</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-neutral-100 p-4">
                  <div className="text-sm font-medium text-neutral-700 mb-4">近7天趋势</div>
                  <LineChart
                    data={selectedStore.weeklyTrend.map(d => ({
                      date: d.date,
                      咨询量: d.consultation,
                      成交量: d.deal,
                      完疗数: d.complete,
                    }))}
                    xKey="date"
                    lines={[
                      { key: '咨询量', name: '咨询量', color: '#165DFF' },
                      { key: '成交量', name: '成交量', color: '#00B42A' },
                      { key: '完疗数', name: '完疗数', color: '#FF7D00' },
                    ]}
                    height={200}
                    showLegend={true}
                  />
                </div>
                <div className="bg-white rounded-xl border border-neutral-100 p-4">
                  <div className="text-sm font-medium text-neutral-700 mb-4">时段客流分布</div>
                  <BarChart
                    data={selectedStore.hourlyDistribution.map(d => ({
                      name: d.time,
                      客流: d.count,
                    }))}
                    xKey="name"
                    bars={[{ key: '客流', name: '客流', color: '#165DFF' }]}
                    height={200}
                    showLegend={false}
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-neutral-100 p-4">
                <div className="text-sm font-medium text-neutral-700 mb-4">套餐分布</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {selectedStore.packageDistribution.map((pkg, index) => {
                    const colors = ['bg-blue-500', 'bg-green-500', 'bg-orange-500', 'bg-purple-500'];
                    const total = selectedStore.packageDistribution.reduce((sum, p) => sum + p.value, 0);
                    return (
                      <div key={index} className="bg-neutral-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`w-2 h-2 rounded-full ${colors[index]}`} />
                          <span className="text-sm text-neutral-600">{pkg.name}</span>
                        </div>
                        <div className="text-xl font-bold text-neutral-700 mb-1">{pkg.value}</div>
                        <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors[index]} rounded-full`}
                            style={{ width: `${(pkg.value / total) * 100}%` }}
                          />
                        </div>
                        <div className="text-xs text-neutral-400 mt-1">
                          占比 {((pkg.value / total) * 100).toFixed(1)}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                onClick={() => setSelectedStore(null)}
                className="btn-outline"
              >
                关闭
              </button>
              <button className="btn-primary flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                查看详细报表
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
