import { create } from 'zustand';

interface AppState {
	cashBalance: number;
	setCashBalance: (amount: number) => void;
	currency: 'USD' | 'KRW';
	setCurrency: (currency: 'USD' | 'KRW') => void;
}

export const useAppStore = create<AppState>((set) => ({
	cashBalance: 0,
	setCashBalance: (amount) => set({ cashBalance: amount }),
	currency: 'USD',
	setCurrency: (currency) => set({ currency }),
}));
