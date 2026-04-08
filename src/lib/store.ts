import { create } from 'zustand';

type UtilityType = 'SMOKE' | 'FLASH' | 'MOLOTOV' | 'HE';

interface UtilityState {
  isAdminMode: boolean;
  toggleAdminMode: () => void;
  
  // Filter
  activeFilter: UtilityType | null;
  setActiveFilter: (type: UtilityType | null) => void;

  // Normal mode
  activeTargetId: string | null;
  setActiveTargetId: (id: string | null) => void;
  activeLineupId: string | null;
  setActiveLineupId: (id: string | null) => void;
  
  // Admin mode
  adminStep: 'NONE' | 'SELECT_TARGET' | 'SELECT_STAND';
  adminTool: 'VIEW' | 'ADD' | 'DELETE';
  targetPos: { x: number, y: number } | null;
  standPos: { x: number, y: number } | null;
  existingTargetId: string | null;
  
  setAdminTool: (tool: 'VIEW' | 'ADD' | 'DELETE') => void;
  startAddingUtility: () => void;
  startAddingToExistingTarget: (targetId: string, pos: { x: number, y: number }) => void;
  setTargetPos: (pos: { x: number, y: number } | null) => void;
  setStandPos: (pos: { x: number, y: number } | null) => void;
  cancelAdding: () => void;
}

export const useStore = create<UtilityState>((set) => ({
  isAdminMode: false,
  toggleAdminMode: () => set((state) => ({ 
    isAdminMode: !state.isAdminMode,
    adminStep: 'NONE',
    adminTool: 'VIEW',
    targetPos: null,
    standPos: null,
    existingTargetId: null,
    activeTargetId: null,
    activeLineupId: null
  })),
  
  activeFilter: null,
  setActiveFilter: (type) => set((state) => ({
    activeFilter: state.activeFilter === type ? null : type,
    activeTargetId: null,
    activeLineupId: null,
  })),

  activeTargetId: null,
  setActiveTargetId: (id) => set({ activeTargetId: id, activeLineupId: null }),
  
  activeLineupId: null,
  setActiveLineupId: (id) => set({ activeLineupId: id }),
  
  adminStep: 'NONE',
  adminTool: 'VIEW',
  setAdminTool: (tool) => set({ adminTool: tool, adminStep: 'NONE', targetPos: null, standPos: null, existingTargetId: null, activeTargetId: null, activeLineupId: null }),
  targetPos: null,
  standPos: null,
  existingTargetId: null,
  
  startAddingUtility: () => set({ adminStep: 'SELECT_TARGET', adminTool: 'ADD', targetPos: null, standPos: null, existingTargetId: null, activeTargetId: null }),
  startAddingToExistingTarget: (targetId, pos) => set({ adminStep: 'SELECT_STAND', adminTool: 'ADD', existingTargetId: targetId, targetPos: pos, standPos: null }),
  setTargetPos: (pos) => set({ targetPos: pos, adminStep: pos ? 'SELECT_STAND' : 'SELECT_TARGET' }),
  setStandPos: (pos) => set({ standPos: pos }),
  cancelAdding: () => set({ adminStep: 'NONE', adminTool: 'VIEW', targetPos: null, standPos: null, existingTargetId: null })
}));

