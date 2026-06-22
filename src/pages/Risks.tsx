import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Camera,
  CalendarX,
  Heart,
  AlertCircle,
  CheckCircle2,
  Clock as ClockIcon,
  XCircle,
  Filter,
  Phone,
  MessageSquare,
  Download,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import PieChart from '@/components/charts/PieChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import {
  risks,
  riskTypeStats,
  riskLevelStats,
  riskStatusStats,
} from '@/data/risks';
import { useAppStore } from '@/store/appStore';
import {
  formatDate,
  formatPhone,
  getRiskTypeLabel,
  getRiskLevelLabel,
  getRiskStatusLabel,
} from '@/utils/format';
import { exportToExcel } from '@/utils/export';
import type { RiskAlert, RiskType, RiskLevel, RiskStatus } from '@/types';

export default function Risks() {
  const { currentStoreId } = useAppStore();
  const [typeFilter, setTypeFilter] = useState<RiskType | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<RiskLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<RiskStatus | 'all'>('all');
  const [selectedRisk, setSelectedRisk] = useState<RiskAlert | null>(null);
  const [handleNote, setHandleNote] = useState('');
  const [riskList, setRiskList] = useState<RiskAlert[]>(risks);

  const filteredRisks = useMemo(() => {
    let data = riskList;
    if (currentStoreId) {
      data = data.filter(r => r.storeId === currentStoreId);
    }
    if (typeFilter !== 'all') {
      data = data.filter(r => r.type === typeFilter);
    }
    if (levelFilter !== 'all') {
      data = data.filter(r => r.level === levelFilter);
    }
    if (statusFilter !== 'all') {
      data = data.filter(r => r.status === statusFilter);
    }
    return data;
  }, [riskList, currentStoreId, typeFilter, levelFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = filteredRisks.length;
    const high = filteredRisks.filter(r => r.level === 'high').length;
    const pending = filteredRisks.filter(r => r.status === 'pending').length;
    const resolved = filteredRisks.filter(r => r.status === 'resolved').length;

    return { total, high, pending, resolved };
  }, [filteredRisks]);

  const dynamicRiskTypeStats = useMemo(() => {
    const typeCount: Record<string, number> = {};
    riskList.forEach(r => {
      const label = getRiskTypeLabel(r.type);
      typeCount[label] = (typeCount[label] || 0) + 1;
    });
    return Object.entries(typeCount).map(([name, value]) => ({ name, value }));
  }, [riskList]);

  const dynamicRiskLevelStats = useMemo(() => {
    return [
      { name: '高风险', value: riskList.filter(r => r.level === 'high').length },
      { name: '中风险', value: riskList.filter(r => r.level === 'medium').length },
      { name: '低风险', value: riskList.filter(r => r.level === 'low').length },
    ];
  }, [riskList]);

  const dynamicRiskStatusStats = useMemo(() => {
    return [
      { name: '待处理', value: riskList.filter(r => r.status === 'pending').length },
      { name: '处理中', value: riskList.filter(r => r.status === 'handling').length },
      { name: '已解决', value: riskList.filter(r => r.status === 'resolved').length },
    ];
  }, [riskList]);

  const typeFilters: Array<{ key: RiskType | 'all'; label: string; icon: typeof AlertTriangle }> = [
    { key: 'all', label: '全部', icon: AlertTriangle },
    { key: 'interval', label: '治疗间隔过长', icon: Clock },
    { key: 'complaint', label: '术后投诉', icon: MessageSquare },
    { key: 'photo', label: '照片缺失', icon: Camera },
    { key: 'overdue', label: '超期未治疗', icon: CalendarX },
    { key: 'abnormal', label: '异常反馈', icon: Heart },
  ];

  const columns = [
    {
      key: 'level',
      title: '风险等级',
      width: 80,
      render: (value: string) => {
        const colors: Record<string, string> = {
          high: 'bg-danger-50 text-danger-600',
          medium: 'bg-warning-50 text-warning-600',
          low: 'bg-success-50 text-success-600',
        };
        const animate = value === 'high' ? 'animate-breathe' : '';
        return (
          <span className={`badge ${colors[value]} ${animate}`}>
            {getRiskLevelLabel(value)}
          </span>
        );
      },
    },
    {
      key: 'type',
      title: '风险类型',
      sortable: true,
      render: (value: string) => getRiskTypeLabel(value),
    },
    { key: 'customerName', title: '客户姓名', sortable: true },
    {
      key: 'phone',
      title: '联系电话',
      render: (value: string) => formatPhone(value),
    },
    {
      key: 'description',
      title: '风险描述',
      width: 250,
    },
    {
      key: 'detectedDate',
      title: '发现日期',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'daysSinceDetected',
      title: '已发现天数',
      sortable: true,
      render: (value: number) => (
        <span className={value > 7 ? 'text-danger-600 font-medium' : 'text-neutral-600'}>
          {value}天
        </span>
      ),
    },
    { key: 'handler', title: '处理人' },
    {
      key: 'status',
      title: '状态',
      sortable: true,
      render: (value: string) => {
        const colors: Record<string, string> = {
          pending: 'bg-danger-50 text-danger-600',
          handling: 'bg-warning-50 text-warning-600',
          resolved: 'bg-success-50 text-success-600',
        };
        return <span className={`badge ${colors[value]}`}>{getRiskStatusLabel(value)}</span>;
      },
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: unknown, row: RiskAlert) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setSelectedRisk(row); }}
            className="p-1.5 text-neutral-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
          >
            <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button className="p-1.5 text-neutral-400 hover:text-success-500 hover:bg-success-50 rounded-lg transition-colors">
            <Phone className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      ),
    },
  ] as Column<RiskAlert>[];

  const handleExport = () => {
    exportToExcel(
      filteredRisks,
      '风险预警名单',
      [
        { key: 'level', title: '风险等级' },
        { key: 'type', title: '风险类型' },
        { key: 'customerName', title: '客户姓名' },
        { key: 'phone', title: '联系电话' },
        { key: 'description', title: '风险描述' },
        { key: 'detectedDate', title: '发现日期' },
        { key: 'storeName', title: '所属门店' },
        { key: 'handler', title: '处理人' },
        { key: 'status', title: '状态' },
      ]
    );
  };

  const handleMarkResolved = () => {
    if (!selectedRisk) return;
    
    setRiskList(prev => prev.map(risk => 
      risk.id === selectedRisk.id 
        ? { 
            ...risk, 
            status: 'resolved' as const, 
            handleResult: handleNote || '已处理',
            handleDate: new Date().toISOString().split('T')[0],
          }
        : risk
    ));
    
    setSelectedRisk(null);
    setHandleNote('');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="风险总数"
          value={stats.total.toString()}
          icon={AlertTriangle}
          color="orange"
          subtitle="当前筛选条件"
        />
        <MetricCard
          title="高风险"
          value={stats.high.toString()}
          icon={AlertCircle}
          color="red"
          trend={{ value: 0.15, isPositive: false }}
          subtitle="需紧急处理"
        />
        <MetricCard
          title="待处理"
          value={stats.pending.toString()}
          icon={ClockIcon}
          color="orange"
          subtitle="等待跟进"
        />
        <MetricCard
          title="已解决"
          value={stats.resolved.toString()}
          icon={CheckCircle2}
          color="green"
          trend={{ value: 0.08, isPositive: true }}
          subtitle="处理完成"
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-500" />
            <span className="text-sm font-medium text-neutral-700">风险筛选</span>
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
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-500">风险等级:</span>
            {(['all', 'high', 'medium', 'low'] as const).map((level) => (
              <button
                key={level}
                onClick={() => setLevelFilter(level)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  levelFilter === level
                    ? 'bg-neutral-700 text-white'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {level === 'all' ? '全部' : getRiskLevelLabel(level)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-500">处理状态:</span>
            {(['all', 'pending', 'handling', 'resolved'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  statusFilter === status
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {status === 'all' ? '全部' : getRiskStatusLabel(status)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">风险类型分布</h3>
              <p className="text-sm text-neutral-400 mt-1">按类型分类统计</p>
            </div>
            <AlertTriangle className="w-5 h-5 text-warning-500" />
          </div>
          <PieChart data={dynamicRiskTypeStats} height={250} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">风险等级分布</h3>
              <p className="text-sm text-neutral-400 mt-1">高/中/低风险占比</p>
            </div>
            <AlertCircle className="w-5 h-5 text-danger-500" />
          </div>
          <PieChart data={dynamicRiskLevelStats} height={250} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-neutral-700">处理状态分布</h3>
              <p className="text-sm text-neutral-400 mt-1">处理进度统计</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-success-500" />
          </div>
          <PieChart data={dynamicRiskStatusStats} height={250} />
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-700">风险预警列表</h3>
            <p className="text-sm text-neutral-400 mt-1">共 {filteredRisks.length} 条风险记录</p>
          </div>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" strokeWidth={1.5} />
            导出名单
          </button>
        </div>
        <DataTable
          columns={columns}
          data={filteredRisks}
          rowKey="id"
          pageSize={10}
          onRowClick={(row) => setSelectedRisk(row)}
        />
      </div>

      {selectedRisk && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="p-6 border-b border-neutral-100">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${
                      selectedRisk.level === 'high' ? 'badge-danger' :
                      selectedRisk.level === 'medium' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {getRiskLevelLabel(selectedRisk.level)}
                    </span>
                    <span className="text-sm text-neutral-500">
                      {getRiskTypeLabel(selectedRisk.type)}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-neutral-700">
                    {selectedRisk.customerName}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedRisk(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-neutral-500 mb-1">联系电话</p>
                  <p className="text-sm font-medium text-neutral-700">{formatPhone(selectedRisk.phone)}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">所属门店</p>
                  <p className="text-sm font-medium text-neutral-700">{selectedRisk.storeName}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">发现日期</p>
                  <p className="text-sm font-medium text-neutral-700">{formatDate(selectedRisk.detectedDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-1">已发现</p>
                  <p className="text-sm font-medium text-danger-600">{selectedRisk.daysSinceDetected}天</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-neutral-500 mb-1">风险描述</p>
                <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-lg">
                  {selectedRisk.description}
                </p>
              </div>
              {selectedRisk.handler && (
                <div>
                  <p className="text-xs text-neutral-500 mb-1">当前处理人</p>
                  <p className="text-sm font-medium text-neutral-700">{selectedRisk.handler}</p>
                </div>
              )}
              {selectedRisk.handleResult && (
                <div>
                  <p className="text-xs text-neutral-500 mb-1">处理结果</p>
                  <p className="text-sm text-neutral-700 bg-success-50 p-3 rounded-lg text-success-700">
                    {selectedRisk.handleResult}
                  </p>
                </div>
              )}
              {selectedRisk.status !== 'resolved' && (
                <div>
                  <p className="text-xs text-neutral-500 mb-2">处理备注</p>
                  <textarea
                    value={handleNote}
                    onChange={(e) => setHandleNote(e.target.value)}
                    placeholder="请输入处理备注..."
                    className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 resize-none"
                    rows={3}
                  />
                </div>
              )}
            </div>
            <div className="p-6 border-t border-neutral-100 flex gap-3 justify-end">
              <button
                onClick={() => setSelectedRisk(null)}
                className="btn-outline"
              >
                关闭
              </button>
              {selectedRisk.status !== 'resolved' && (
                <button
                  onClick={handleMarkResolved}
                  className="btn-primary flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  标记已解决
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
