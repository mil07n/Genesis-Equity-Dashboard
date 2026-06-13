'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Types ───
export interface PortfolioEntry {
  id: string
  ticker: string        // e.g. "RELIANCE.NS"
  displayName: string   // e.g. "Reliance Industries"
  shares: number
  avgBuyPrice: number
  purchaseDate: string  // ISO string
  currentPrice?: number
}

export interface AppState {
  // Active ticker for all charts (cross-module sync)
  selectedTicker: string
  setSelectedTicker: (ticker: string) => void

  // Portfolio
  portfolio: PortfolioEntry[]
  addPortfolioEntry: (entry: Omit<PortfolioEntry, 'id'>) => void
  removePortfolioEntry: (id: string) => void
  updateCurrentPrices: (prices: Record<string, number>) => void

  // UI state
  isNavOpen: boolean
  setNavOpen: (open: boolean) => void

  // Quick Watch
  quickWatch: Array<{ ticker: string; name: string }>
  addQuickWatch: (ticker: string, name: string) => void
  removeQuickWatch: (ticker: string) => void
}

// ─── Store ───
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedTicker: 'RELIANCE.NS',
      setSelectedTicker: (ticker) => set({ selectedTicker: ticker }),

      portfolio: [],
      addPortfolioEntry: (entry) =>
        set((state) => ({
          portfolio: [
            ...state.portfolio,
            { ...entry, id: crypto.randomUUID() },
          ],
        })),
      removePortfolioEntry: (id) =>
        set((state) => ({
          portfolio: state.portfolio.filter((e) => e.id !== id),
        })),
      updateCurrentPrices: (prices) =>
        set((state) => ({
          portfolio: state.portfolio.map((entry) => ({
            ...entry,
            currentPrice: prices[entry.ticker] ?? entry.currentPrice,
          })),
        })),

      isNavOpen: false,
      setNavOpen: (open) => set({ isNavOpen: open }),

      quickWatch: [
        { ticker: 'RELIANCE.NS', name: 'Reliance' },
        { ticker: 'TCS.NS', name: 'TCS' },
        { ticker: 'INFY.NS', name: 'Infosys' },
        { ticker: 'HDFCBANK.NS', name: 'HDFC Bank' },
        { ticker: 'SBIN.NS', name: 'State Bank' },
      ],
      addQuickWatch: (ticker, name) =>
        set((state) => {
          if (state.quickWatch.find(w => w.ticker === ticker)) return state
          return { quickWatch: [...state.quickWatch, { ticker, name }] }
        }),
      removeQuickWatch: (ticker) =>
        set((state) => ({
          quickWatch: state.quickWatch.filter(w => w.ticker !== ticker),
        })),
    }),
    {
      name: 'genesis-app-state',
      partialize: (state) => ({
        portfolio: state.portfolio,
        selectedTicker: state.selectedTicker,
        quickWatch: state.quickWatch,
      }),
    }
  )
)
