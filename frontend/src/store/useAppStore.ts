import { create } from 'zustand';

interface AppState {
	cashBalance: number;
	setCashBalance: (amount: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
	cashBalance: 0,
	setCashBalance: (amount) => set({ cashBalance: amount }),
}));
