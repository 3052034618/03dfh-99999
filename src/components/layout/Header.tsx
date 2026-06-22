import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Calendar,
  Bell,
  Search,
  Store,
  User,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { stores } from '@/data/stores';
import type { TimeRange } from '@/types';

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: '7d', label: '近7天' },
  { value: '30d', label: '近30天' },
  { value: '90d', label: '近90天' },
  { value: 'year', label: '本年度' },
];

const pageTitles: Record<string, string> = {
  '/overview': '门店总览',
  '/funnel': '项目漏斗',
  '/doctors': '医生表现',
  '/customers': '客户分层',
  '/risks': '风险预警',
  '/reports': '报表导出',
};

export default function Header() {
  const location = useLocation();
  const { currentStoreId, setCurrentStoreId, timeRange, setTimeRange } = useAppStore();
  const [showStoreDropdown, setShowStoreDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const currentStore = stores.find(s => s.id === currentStoreId);
  const currentPage = pageTitles[location.pathname] || '首页';

  return (
    <header className="h-16 bg-white border-b border-neutral-100 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-neutral-400">首页</span>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
          <span className="text-neutral-700 font-medium">{currentPage}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="flex items-center gap-2 w-64 h-9 bg-neutral-50 rounded-lg px-3 border border-transparent focus-within:border-primary-200 focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-neutral-400" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="搜索客户、医生、门店..."
              className="flex-1 bg-transparent text-sm text-neutral-700 placeholder:text-neutral-400 outline-none"
            />
          </div>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowStoreDropdown(!showStoreDropdown)}
            className="flex items-center gap-2 h-9 px-3 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <Store className="w-4 h-4 text-neutral-500" strokeWidth={1.5} />
            <span className="text-sm text-neutral-700">
              {currentStore ? currentStore.name : '全部门店'}
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 rotate-90" strokeWidth={1.5} />
          </button>
          
          {showStoreDropdown && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-neutral-100 py-2 z-50">
              <button
                onClick={() => { setCurrentStoreId(null); setShowStoreDropdown(false); }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-50 ${!currentStoreId ? 'text-primary-600 bg-primary-50' : 'text-neutral-700'}`}
              >
                全部门店
              </button>
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => { setCurrentStoreId(store.id); setShowStoreDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-50 ${currentStoreId === store.id ? 'text-primary-600 bg-primary-50' : 'text-neutral-700'}`}
                >
                  {store.name}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1 bg-neutral-50 rounded-lg p-1">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                timeRange === range.value
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-1">
          <button className="relative w-9 h-9 flex items-center justify-center text-neutral-500 hover:bg-neutral-50 rounded-lg transition-colors">
            <Calendar className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button className="relative w-9 h-9 flex items-center justify-center text-neutral-500 hover:bg-neutral-50 rounded-lg transition-colors">
            <Bell className="w-5 h-5" strokeWidth={1.5} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full" />
          </button>
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 h-9 pl-1 pr-3 hover:bg-neutral-50 rounded-lg transition-colors"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" strokeWidth={2} />
            </div>
            <span className="text-sm text-neutral-700 font-medium">张经理</span>
          </button>
          
          {showUserMenu && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-neutral-100 py-2 z-50">
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50">
                <User className="w-4 h-4" strokeWidth={1.5} />
                个人设置
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-500 hover:bg-danger-50">
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
