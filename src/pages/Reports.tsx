import { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Calendar,
  Users,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Building2,
  DollarSign,
  BarChart3,
  PieChart,
  FileDown,
  RefreshCw,
  History,
  ChevronDown,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import {
  weeklyReport,
  storeComparisonData,
  exportHistory,
  priceComparisonData,
} from '@/data/reports';
import { useAppStore } from '@/store/appStore';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getExportTypeLabel,
  getExportStatusLabel,
} from '@/utils/format';
import { exportToExcel, generateWeeklyReportPDF, generateStoreComparisonPDF } from '@/utils/export';
import type { WeeklyReport as WeeklyReportType, TimeRange } from '@/types';

export default function Reports() {
  const { currentStoreId, timeRange, setTimeRange } = useAppStore();
  const [activeTab, setActiveTab] = useState<'weekly' | 'comparison' | 'history'>('weekly');
  const [reportPeriod, setReportPeriod] = useState<TimeRange>('week');
  const [selectedStore, setSelectedStore] = useState<string | null>(null);

  const reportData = useMemo(() => {
    if (currentStoreId && selectedStore === null) {
      setSelectedStore(currentStoreId);
    }
    return weeklyReport;
  }, [currentStoreId]);

  const scheduleData = useMemo(() => [
    { name: '周一', doctor: 4, consultant: 6, treatment: 18 },
    { name: '周二', doctor: 3, consultant: 5, treatment: 15 },
    { name: '周三', doctor: 5, consultant: 6, treatment: 22 },
    { name: '周四', doctor: 4, consultant: 4, treatment: 16 },
    { name: '周五', doctor: 5, consultant: 6, treatment: 24 },
    { name: '周六', doctor: 6, consultant: 8, treatment: 32 },
    { name: '周日', doctor: 4, consultant: 6, treatment: 20 },
  ], []);

  const utilizationData = useMemo(() => [
    { name: 'M22-A', utilization: 85, treatments: 28 },
    { name: 'M22-B', utilization: 72, treatments: 24 },
    { name: 'BBL', utilization: 90, treatments: 36 },
    { name: 'DPL', utilization: 68, treatments: 18 },
    { name: '黄金微针', utilization: 45, treatments: 12 },
  ], []);

  const storeComparisonColumns = [
    {
      key: 'storeName',
      title: '门店',
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary-500" />
          <span className="font-medium">{value}</span>
          <span className="text-xs text-neutral-400">{row.city}</span>
        </div>
      ),
    },
    {
      key: 'consultationCount',
      title: '咨询量',
      sortable: true,
    },
    {
      key: 'transactionCount',
      title: '成交量',
      sortable: true,
    },
    {
      key: 'conversionRate',
      title: '转化率',
      sortable: true,
      render: (value: number) => (
        <div>
          <span className={`font-medium ${
            value >= 0.5 ? 'text-success-600' :
            value >= 0.35 ? 'text-neutral-700' : 'text-danger-600'
          }`}>
            {(value * 100).toFixed(1)}%
          </span>
          <div className="w-20 h-1.5 bg-neutral-100 rounded-full mt-1 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                value >= 0.5 ? 'bg-success-500' :
                value >= 0.35 ? 'bg-primary-500' : 'bg-danger-500'
              }`}
              style={{ width: `${value * 100}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'completionRate',
      title: '完疗率',
      sortable: true,
      render: (value: number) => (
        <div>
          <span className={`font-medium ${
            value >= 0.9 ? 'text-success-600' :
            value >= 0.75 ? 'text-neutral-700' : 'text-danger-600'
          }`}>
            {(value * 100).toFixed(1)}%
          </span>
          <div className="w-20 h-1.5 bg-neutral-100 rounded-full mt-1 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                value >= 0.9 ? 'bg-success-500' :
                value >= 0.75 ? 'bg-primary-500' : 'bg-danger-500'
              }`}
              style={{ width: `${value * 100}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'avgTransactionAmount',
      title: '客单价',
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'totalRevenue',
      title: '总营收',
      sortable: true,
      render: (value: number) => (
        <span className="font-semibold text-primary-600">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'riskCount',
      title: '风险数',
      sortable: true,
      render: (value: number) => (
        <span className={`font-medium ${
          value === 0 ? 'text-success-600' :
          value <= 3 ? 'text-warning-600' : 'text-danger-600'
        }`}>
          {value}
        </span>
      ),
    },
  ] as Column<any>[];

  const exportHistoryColumns = [
    {
      key: 'type',
      title: '报表类型',
      sortable: true,
      render: (value: string) => (
        <div className="flex items-center gap-2">
          {value === 'weekly' ? (
            <FileText className="w-4 h-4 text-primary-500" />
          ) : value === 'comparison' ? (
            <BarChart3 className="w-4 h-4 text-success-500" />
          ) : value === 'customer' ? (
            <Users className="w-4 h-4 text-warning-500" />
          ) : (
            <FileSpreadsheet className="w-4 h-4 text-neutral-500" />
          )}
          <span>{getExportTypeLabel(value)}</span>
        </div>
      ),
    },
    {
      key: 'name',
      title: '报表名称',
    },
    {
      key: 'format',
      title: '格式',
      render: (value: string) => (
        <span className={`badge ${
          value === 'xlsx' ? 'badge-success' :
          value === 'pdf' ? 'badge-neutral' : 'badge-warning'
        }`}>
          {value.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'size',
      title: '大小',
    },
    {
      key: 'exportedBy',
      title: '导出人',
    },
    {
      key: 'exportedAt',
      title: '导出时间',
      sortable: true,
      render: (value: string) => formatDateTime(value),
    },
    {
      key: 'status',
      title: '状态',
      render: (value: string) => {
        const icons: Record<string, typeof CheckCircle2> = {
          completed: CheckCircle2,
          pending: RefreshCw,
          failed: AlertCircle,
        };
        const Icon = icons[value] || CheckCircle2;
        const colors: Record<string, string> = {
          completed: 'text-success-600',
          pending: 'text-warning-600',
          failed: 'text-danger-600',
        };
        return (
          <div className={`flex items-center gap-1 ${colors[value]}`}>
            <Icon className="w-4 h-4" />
            <span>{getExportStatusLabel(value)}</span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: unknown, row: any) => (
        <button className="p-1.5 text-neutral-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors">
          <Download className="w-4 h-4" strokeWidth={1.5} />
        </button>
      ),
    },
  ] as Column<any>[];

  const handleExportWeekly = async (format: 'xlsx' | 'pdf') => {
    if (format === 'pdf') {
      await generateWeeklyReportPDF(
        {
          storeName: reportData.storeName,
          period: reportData.period,
          coreMetrics: reportData.coreMetrics,
          scheduleData,
          utilizationData,
          keyPoints: reportData.keyPoints,
        },
        '光子嫩肤运营周报'
      );
    } else {
      const excelData = [
        { category: '核心经营指标', item: '咨询量', value: `${reportData.coreMetrics.consultationCount} 人` },
        { category: '核心经营指标', item: '成交量', value: `${reportData.coreMetrics.transactionCount} 人` },
        { category: '核心经营指标', item: '转化率', value: `${(reportData.coreMetrics.conversionRate * 100).toFixed(1)}%` },
        { category: '核心经营指标', item: '开疗率', value: `${(reportData.coreMetrics.startRate * 100).toFixed(1)}%` },
        { category: '核心经营指标', item: '完疗率', value: `${(reportData.coreMetrics.completionRate * 100).toFixed(1)}%` },
        { category: '核心经营指标', item: '客单价', value: formatCurrency(reportData.coreMetrics.avgTransactionAmount) },
        { category: '核心经营指标', item: '总营收', value: formatCurrency(reportData.coreMetrics.totalRevenue) },
        ...scheduleData.map(d => ({ category: '人员排班', item: d.name, value: `医生${d.doctor}人, 顾问${d.consultant}人, 治疗量${d.treatment}例` })),
        ...utilizationData.map(d => ({ category: '仪器利用率', item: d.name, value: `利用率${d.utilization}%, 治疗${d.treatments}例` })),
        ...reportData.keyPoints.map((p, i) => ({ category: '重点关注', item: `事项${i + 1}`, value: p.content })),
      ];
      
      exportToExcel(
        excelData,
        '光子嫩肤运营周报',
        [
          { key: 'category', title: '分类' },
          { key: 'item', title: '项目' },
          { key: 'value', title: '内容' },
        ]
      );
    }
  };

  const handleExportComparison = async (format: 'xlsx' | 'pdf') => {
    const period = timeRange === 'week' ? '近7天' : timeRange === 'month' ? '近30天' : '近90天';
    
    if (format === 'pdf') {
      await generateStoreComparisonPDF(
        storeComparisonData,
        period,
        '门店经营对比分析表'
      );
    } else {
      const excelData = storeComparisonData.map(store => ({
        门店: store.storeName,
        城市: store.city,
        咨询量: store.consultationCount,
        成交量: store.transactionCount,
        转化率: `${(store.conversionRate * 100).toFixed(1)}%`,
        开疗率: `${(store.startRate * 100).toFixed(1)}%`,
        完疗率: `${(store.completionRate * 100).toFixed(1)}%`,
        客单价: formatCurrency(store.avgTransactionAmount),
        总营收: formatCurrency(store.totalRevenue),
        风险数: store.riskCount,
      }));
      
      exportToExcel(excelData, '门店经营对比分析表');
    }
  };

  const tabs = [
    { key: 'weekly', label: '周报生成', icon: FileText },
    { key: 'comparison', label: '门店对比', icon: Building2 },
    { key: 'history', label: '导出历史', icon: History },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="card">
        <div className="flex items-center gap-2 p-1 bg-neutral-50 rounded-xl w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === tab.key
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'weekly' && (
        <>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-xl font-semibold text-neutral-700">
                  光子嫩肤运营周报
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  {reportData.period} · {reportData.storeName}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-neutral-50 rounded-lg p-1">
                  {(['day', 'week', 'month', 'quarter'] as const).map((period) => (
                    <button
                      key={period}
                      onClick={() => setReportPeriod(period)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                        reportPeriod === period
                          ? 'bg-white text-primary-600 shadow-sm'
                          : 'text-neutral-500 hover:text-neutral-700'
                      }`}
                    >
                      {period === 'day' ? '日报' :
                       period === 'week' ? '周报' :
                       period === 'month' ? '月报' : '季报'}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExportWeekly('xlsx')}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    导出Excel
                  </button>
                  <button
                    onClick={() => handleExportWeekly('pdf')}
                    className="btn-primary flex items-center gap-2"
                  >
                    <FileDown className="w-4 h-4" />
                    导出PDF
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <MetricCard
                title="咨询量"
                value={reportData.coreMetrics.consultationCount.toString()}
                icon={Users}
                color="blue"
                trend={reportData.coreMetrics.trends.consultation}
              />
              <MetricCard
                title="成交量"
                value={reportData.coreMetrics.transactionCount.toString()}
                icon={DollarSign}
                color="green"
                trend={reportData.coreMetrics.trends.transaction}
              />
              <MetricCard
                title="转化率"
                value={`${(reportData.coreMetrics.conversionRate * 100).toFixed(1)}%`}
                icon={TrendingUp}
                color="orange"
                trend={reportData.coreMetrics.trends.conversion}
              />
              <MetricCard
                title="总营收"
                value={formatCurrency(reportData.coreMetrics.totalRevenue)}
                icon={BarChart3}
                color="purple"
                trend={reportData.coreMetrics.trends.revenue}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-neutral-50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    <span className="font-medium text-neutral-700">人员排班分析</span>
                  </div>
                </div>
                <BarChart
                  data={scheduleData}
                  xKey="name"
                  bars={[
                    { key: 'doctor', name: '医生排班', color: '#165DFF' },
                    { key: 'consultant', name: '顾问排班', color: '#00B42A' },
                    { key: 'treatment', name: '治疗量', color: '#FF7D00' },
                  ]}
                  height={280}
                />
              </div>

              <div className="bg-neutral-50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-success-500" />
                    <span className="font-medium text-neutral-700">仪器利用率</span>
                  </div>
                </div>
                <div className="space-y-4">
                  {utilizationData.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-neutral-700">{item.name}</span>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-semibold ${
                            item.utilization >= 85 ? 'text-success-600' :
                            item.utilization >= 60 ? 'text-primary-600' : 'text-warning-600'
                          }`}>
                            {item.utilization}%
                          </span>
                          <span className="text-xs text-neutral-400">{item.treatments}例</span>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-neutral-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            item.utilization >= 85 ? 'bg-gradient-to-r from-success-400 to-success-600' :
                            item.utilization >= 60 ? 'bg-gradient-to-r from-primary-400 to-primary-600' :
                            'bg-gradient-to-r from-warning-400 to-warning-600'
                          }`}
                          style={{ width: `${item.utilization}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary-50 to-success-50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-4 h-4 text-warning-500" />
                <span className="font-medium text-neutral-700">本周重点关注事项</span>
              </div>
              <div className="space-y-3">
                {reportData.keyPoints.map((point, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 bg-white rounded-lg p-3 shadow-sm"
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${
                      point.priority === 'high' ? 'bg-danger-500' :
                      point.priority === 'medium' ? 'bg-warning-500' : 'bg-success-500'
                    }`}>
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm text-neutral-700">{point.content}</p>
                      <p className="text-xs text-neutral-400 mt-1">{point.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'comparison' && (
        <>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-xl font-semibold text-neutral-700">
                  门店对比分析表
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  用于月度经营会讨论价格、活动和服务流程优化
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as TimeRange)}
                    className="appearance-none pl-4 pr-10 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm font-medium text-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
                  >
                    <option value="week">近7天</option>
                    <option value="month">近30天</option>
                    <option value="quarter">近90天</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                </div>
                <button
                  onClick={() => handleExportComparison('xlsx')}
                  className="btn-secondary flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  导出Excel
                </button>
                <button
                  onClick={() => handleExportComparison('pdf')}
                  className="btn-primary flex items-center gap-2"
                >
                  <FileDown className="w-4 h-4" />
                  导出PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-neutral-50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-success-500" />
                    <span className="font-medium text-neutral-700">各门店营收对比</span>
                  </div>
                </div>
                <BarChart
                  data={storeComparisonData}
                  xKey="storeName"
                  bars={[{ key: 'totalRevenue', name: '总营收', color: '#00B42A' }]}
                  height={280}
                  showLegend={false}
                />
              </div>

              <div className="bg-neutral-50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-primary-500" />
                    <span className="font-medium text-neutral-700">套餐价格对比</span>
                  </div>
                </div>
                <BarChart
                  data={priceComparisonData}
                  xKey="packageName"
                  bars={[
                    { key: 'storeA', name: '国贸店', color: '#165DFF' },
                    { key: 'storeB', name: '朝阳店', color: '#00B42A' },
                    { key: 'storeC', name: '海淀店', color: '#FF7D00' },
                    { key: 'storeD', name: '望京店', color: '#722ED1' },
                    { key: 'storeE', name: '三里屯店', color: '#F53F3F' },
                  ]}
                  height={280}
                  horizontal
                />
              </div>
            </div>

            <div className="mb-4">
              <LineChart
                data={storeComparisonData.map(s => ({
                  name: s.storeName,
                  转化率: s.conversionRate * 100,
                  开疗率: s.startRate * 100,
                  完疗率: s.completionRate * 100,
                }))}
                xKey="name"
                lines={[
                  { key: '转化率', name: '转化率', color: '#165DFF' },
                  { key: '开疗率', name: '开疗率', color: '#00B42A' },
                  { key: '完疗率', name: '完疗率', color: '#FF7D00' },
                ]}
                height={300}
                yAxisLabel="百分比 (%)"
              />
            </div>

            <DataTable
              columns={storeComparisonColumns}
              data={storeComparisonData}
              rowKey="id"
              pageSize={10}
            />
          </div>
        </>
      )}

      {activeTab === 'history' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-xl font-semibold text-neutral-700">
                导出历史记录
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                查看所有已导出的报表记录
              </p>
            </div>
            <button className="btn-secondary flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
          </div>
          <DataTable
            columns={exportHistoryColumns}
            data={exportHistory}
            rowKey="id"
            pageSize={10}
          />
        </div>
      )}
    </div>
  );
}
