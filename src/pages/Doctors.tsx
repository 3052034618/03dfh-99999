import { useMemo, useState } from 'react';
import {
  Users,
  FileText,
  Star,
  AlertCircle,
  Phone,
  TrendingUp,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import MetricCard from '@/components/cards/MetricCard';
import BarChart from '@/components/charts/BarChart';
import PieChart from '@/components/charts/PieChart';
import DataTable, { Column } from '@/components/tables/DataTable';
import { doctors, consultants, churnReasons } from '@/data/doctors';
import { useAppStore } from '@/store/appStore';
import { formatPercent, formatPhone } from '@/utils/format';
import type { Doctor, Consultant } from '@/types';

export default function Doctors() {
  const { currentStoreId } = useAppStore();
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [activeTab, setActiveTab] = useState<'doctors' | 'consultants'>('doctors');

  const filteredDoctors = useMemo(() => {
    if (!currentStoreId) return doctors;
    return doctors.filter(d => d.storeId === currentStoreId);
  }, [currentStoreId]);

  const filteredConsultants = useMemo(() => {
    if (!currentStoreId) return consultants;
    return consultants.filter(c => c.storeId === currentStoreId);
  }, [currentStoreId]);

  const doctorColumns = [
    {
      key: 'ranking',
      title: '排名',
      width: 60,
      render: (value: number) => (
        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
          value === 1 ? 'bg-warning-500 text-white' :
          value === 2 ? 'bg-neutral-300 text-white' :
          value === 3 ? 'bg-warning-700 text-white' :
          'bg-neutral-100 text-neutral-500'
        }`}>
          {value}
        </div>
      ),
    },
    {
      key: 'avatar',
      title: '医生',
      render: (_: string, row: Doctor) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt={row.name} className="w-10 h-10 rounded-full bg-neutral-100" />
          <div>
            <div className="font-medium text-neutral-700">{row.name}</div>
            <div className="text-xs text-neutral-400">{row.title}</div>
          </div>
        </div>
      ),
    },
    { key: 'storeName', title: '所属门店' },
    { key: 'specialty', title: '专长' },
    {
      key: 'planCount',
      title: '方案开具',
      sortable: true,
      render: (value: number) => <span className="font-semibold">{value}</span>,
    },
    {
      key: 'patientCount',
      title: '服务客户',
      sortable: true,
    },
    {
      key: 'satisfactionScore',
      title: '满意度',
      sortable: true,
      render: (value: number) => (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-warning-500 fill-warning-500" />
          <span className="font-semibold">{value.toFixed(1)}</span>
        </div>
      ),
    },
    {
      key: 'abnormalFeedbackRate',
      title: '异常反馈',
      sortable: true,
      render: (value: number) => (
        <span className={value > 0.05 ? 'text-danger-600' : value > 0.03 ? 'text-warning-600' : 'text-success-600'}>
          {formatPercent(value)}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: unknown, row: Doctor) => (
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedDoctor(row); }}
          className="btn-outline text-xs px-3 py-1"
        >
          查看详情
        </button>
      ),
    },
  ] as Column<Doctor>[];

  const consultantColumns = [
    {
      key: 'name',
      title: '顾问',
      render: (value: string) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-primary-600 font-semibold">{value[0]}</span>
          </div>
          <div>
            <div className="font-medium text-neutral-700">{value}</div>
            <div className="text-xs text-neutral-400">美容顾问</div>
          </div>
        </div>
      ),
    },
    { key: 'storeName', title: '所属门店' },
    {
      key: 'totalCustomers',
      title: '总客户数',
      sortable: true,
    },
    {
      key: 'activeCustomers',
      title: '活跃客户',
      sortable: true,
    },
    {
      key: 'followUpCompleteRate',
      title: '回访完成率',
      sortable: true,
      render: (value: number) => (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">{formatPercent(value)}</span>
          </div>
          <div className="progress-bar w-24">
            <div
              className="progress-bar-fill bg-primary-500"
              style={{ width: `${value * 100}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'renewalFollowRate',
      title: '续费跟进率',
      sortable: true,
      render: (value: number) => (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">{formatPercent(value)}</span>
          </div>
          <div className="progress-bar w-24">
            <div
              className="progress-bar-fill bg-success-500"
              style={{ width: `${value * 100}%` }}
            />
          </div>
        </div>
      ),
    },
  ] as Column<Consultant>[];

  const avgSatisfaction = filteredDoctors.reduce((sum, d) => sum + d.satisfactionScore, 0) / filteredDoctors.length;
  const totalPlans = filteredDoctors.reduce((sum, d) => sum + d.planCount, 0);
  const avgAbnormalRate = filteredDoctors.reduce((sum, d) => sum + d.abnormalFeedbackRate, 0) / filteredDoctors.length;
  const avgFollowUpRate = filteredConsultants.reduce((sum, c) => sum + c.followUpCompleteRate, 0) / filteredConsultants.length;

  const satisfactionData = useMemo(() => {
    return filteredDoctors.slice(0, 6).map(d => ({
      name: d.name,
      满意度: Number(d.satisfactionScore.toFixed(2)),
      异常反馈率: Number((d.abnormalFeedbackRate * 100).toFixed(2)),
    }));
  }, [filteredDoctors]);

  const churnReasonData = churnReasons.map(r => ({
    name: r.reason,
    value: r.count,
  }));

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="医生总数"
          value={filteredDoctors.length.toString()}
          icon={Users}
          color="blue"
          subtitle="在岗医生"
        />
        <MetricCard
          title="方案开具总量"
          value={totalPlans.toString()}
          icon={FileText}
          color="green"
          trend={{ value: 0.08, isPositive: true }}
          subtitle="本月累计"
        />
        <MetricCard
          title="平均满意度"
          value={avgSatisfaction.toFixed(2)}
          icon={Star}
          color="orange"
          subtitle={`${filteredDoctors.length}位医生参评`}
        />
        <MetricCard
          title="平均回访完成率"
          value={formatPercent(avgFollowUpRate)}
          icon={Phone}
          color="purple"
          trend={{ value: 0.03, isPositive: true }}
          subtitle="顾问回访"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('doctors')}
          className={`px-6 py-2.5 text-sm font-medium rounded-xl transition-all ${
            activeTab === 'doctors'
              ? 'bg-primary-500 text-white shadow-md'
              : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-100'
          }`}
        >
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            医生表现
          </span>
        </button>
        <button
          onClick={() => setActiveTab('consultants')}
          className={`px-6 py-2.5 text-sm font-medium rounded-xl transition-all ${
            activeTab === 'consultants'
              ? 'bg-primary-500 text-white shadow-md'
              : 'bg-white text-neutral-600 hover:bg-neutral-50 border border-neutral-100'
          }`}
        >
          <span className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            顾问回访
          </span>
        </button>
      </div>

      {activeTab === 'doctors' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-neutral-700">医生满意度排名</h3>
                  <p className="text-sm text-neutral-400 mt-1">满意度与异常反馈率对比</p>
                </div>
                <BarChart3 className="w-5 h-5 text-primary-500" />
              </div>
              <BarChart
                data={satisfactionData}
                xKey="name"
                bars={[
                  { key: '满意度', name: '满意度', color: '#165DFF' },
                ]}
                height={320}
              />
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-neutral-700">客户流失原因</h3>
                  <p className="text-sm text-neutral-400 mt-1">按原因分类统计</p>
                </div>
                <AlertCircle className="w-5 h-5 text-danger-500" />
              </div>
              <PieChart data={churnReasonData} height={320} />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-serif text-lg font-semibold text-neutral-700">医生排行榜</h3>
                <p className="text-sm text-neutral-400 mt-1">按满意度综合排名</p>
              </div>
            </div>
            <DataTable
              columns={doctorColumns}
              data={filteredDoctors}
              rowKey="id"
              pageSize={10}
              onRowClick={(row) => setSelectedDoctor(row)}
            />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-neutral-700">回访完成率</h3>
                  <p className="text-sm text-neutral-400 mt-1">各顾问回访完成情况</p>
                </div>
                <Phone className="w-5 h-5 text-success-500" />
              </div>
              <BarChart
                data={filteredConsultants.map(c => ({
                  name: c.name,
                  回访完成率: Number((c.followUpCompleteRate * 100).toFixed(1)),
                  续费跟进率: Number((c.renewalFollowRate * 100).toFixed(1)),
                }))}
                xKey="name"
                bars={[
                  { key: '回访完成率', name: '回访完成率(%)', color: '#165DFF' },
                  { key: '续费跟进率', name: '续费跟进率(%)', color: '#00B42A' },
                ]}
                height={320}
              />
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-neutral-700">流失原因详情</h3>
                  <p className="text-sm text-neutral-400 mt-1">具体原因及占比</p>
                </div>
                <TrendingUp className="w-5 h-5 text-warning-500" />
              </div>
              <div className="space-y-4">
                {churnReasons.map((reason, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-neutral-600">{reason.reason}</span>
                      <span className="text-sm font-medium text-neutral-700">
                        {reason.count}人 ({formatPercent(reason.percentage)})
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${reason.percentage * 100}%`,
                          backgroundColor: i === 0 ? '#F53F3F' : i === 1 ? '#FF7D00' : '#165DFF',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-serif text-lg font-semibold text-neutral-700">顾问表现</h3>
                <p className="text-sm text-neutral-400 mt-1">回访与续费跟进情况</p>
              </div>
            </div>
            <DataTable
              columns={consultantColumns}
              data={filteredConsultants}
              rowKey="id"
              pageSize={10}
            />
          </div>
        </>
      )}

      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="p-6 border-b border-neutral-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img src={selectedDoctor.avatar} alt={selectedDoctor.name} className="w-16 h-16 rounded-full bg-neutral-100" />
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-neutral-700">{selectedDoctor.name}</h3>
                    <p className="text-sm text-neutral-500">{selectedDoctor.title} · {selectedDoctor.storeName}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoctor(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-500"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-neutral-50 rounded-xl">
                  <div className="text-2xl font-bold text-primary-600">{selectedDoctor.planCount}</div>
                  <div className="text-xs text-neutral-500 mt-1">方案开具</div>
                </div>
                <div className="text-center p-4 bg-neutral-50 rounded-xl">
                  <div className="text-2xl font-bold text-success-600">{selectedDoctor.satisfactionScore.toFixed(1)}</div>
                  <div className="text-xs text-neutral-500 mt-1">满意度</div>
                </div>
                <div className="text-center p-4 bg-neutral-50 rounded-xl">
                  <div className="text-2xl font-bold text-warning-600">{selectedDoctor.patientCount}</div>
                  <div className="text-xs text-neutral-500 mt-1">服务客户</div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-neutral-700 mb-2">专长领域</h4>
                  <p className="text-sm text-neutral-600">{selectedDoctor.specialty}</p>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-700 mb-2">平均治疗时长</h4>
                  <p className="text-sm text-neutral-600">{selectedDoctor.avgTreatmentTime}分钟</p>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-700 mb-2">异常反馈率</h4>
                  <div className="flex items-center gap-3">
                    <div className="progress-bar flex-1">
                      <div
                        className={`progress-bar-fill ${selectedDoctor.abnormalFeedbackRate > 0.05 ? 'bg-danger-500' : 'bg-success-500'}`}
                        style={{ width: `${selectedDoctor.abnormalFeedbackRate * 1000}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${selectedDoctor.abnormalFeedbackRate > 0.05 ? 'text-danger-600' : 'text-success-600'}`}>
                      {formatPercent(selectedDoctor.abnormalFeedbackRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
