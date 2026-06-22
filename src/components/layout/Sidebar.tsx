import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Funnel,
  Users,
  UserCircle,
  AlertTriangle,
  FileSpreadsheet,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  { path: '/overview', label: '门店总览', icon: LayoutDashboard },
  { path: '/funnel', label: '项目漏斗', icon: Funnel },
  { path: '/doctors', label: '医生表现', icon: Users },
  { path: '/customers', label: '客户分层', icon: UserCircle },
  { path: '/risks', label: '风险预警', icon: AlertTriangle },
  { path: '/reports', label: '报表导出', icon: FileSpreadsheet },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-neutral-100 flex flex-col h-screen fixed left-0 top-0 z-30">
      <div className="h-16 flex items-center px-6 border-b border-neutral-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-neutral-700 leading-tight">
              光子嫩肤
            </h1>
            <p className="text-xs text-neutral-400">经营分析后台</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary-50 text-primary-600 shadow-sm'
                      : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'
                  )
                }
              >
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
      
      <div className="p-4 border-t border-neutral-100">
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-4">
          <p className="text-xs font-medium text-primary-700 mb-2">当前角色</p>
          <p className="text-sm font-semibold text-primary-800">区域经理</p>
          <p className="text-xs text-primary-600 mt-1">管理5家门店</p>
        </div>
      </div>
    </aside>
  );
}
