import { create } from 'zustand';
import type { Store, UserRole, TimeRange } from '@/types';

interface AppState {
  userRole: UserRole;
  currentStoreId: string | null;
  stores: Store[];
  timeRange: TimeRange;
  setUserRole: (role: UserRole) => void;
  setCurrentStoreId: (id: string | null) => void;
  setStores: (stores: Store[]) => void;
  setTimeRange: (range: TimeRange) => void;
}

export const useAppStore = create<AppState>((set) => ({
  userRole: 'manager',
  currentStoreId: null,
  stores: [],
  timeRange: '30d',
  setUserRole: (role) => set({ userRole: role }),
  setCurrentStoreId: (id) => set({ currentStoreId: id }),
  setStores: (stores) => set({ stores }),
  setTimeRange: (range) => set({ timeRange: range }),
}));
