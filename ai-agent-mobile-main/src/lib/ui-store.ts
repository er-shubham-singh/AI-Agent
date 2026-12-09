import { create } from 'zustand';

type UiStore = {
  moreOpen: boolean;
  tabBarHeight: number;
  setMoreOpen: (open: boolean) => void;
  toggleMore: () => void;
  setTabBarHeight: (height: number) => void;
};

export const useUiStore = create<UiStore>((set) => ({
  moreOpen: false,
  tabBarHeight: 68,
  setMoreOpen: (moreOpen) => set({ moreOpen }),
  toggleMore: () => set((s) => ({ moreOpen: !s.moreOpen })),
  setTabBarHeight: (tabBarHeight) => set({ tabBarHeight }),
}));
