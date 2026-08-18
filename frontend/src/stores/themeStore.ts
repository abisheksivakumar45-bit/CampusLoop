import { create } from 'zustand'

interface ThemeState {
  dark: boolean
  toggle: () => void
}

function getInitialDark(): boolean {
  const stored = localStorage.getItem('theme-dark')
  if (stored !== null) return stored === 'true'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export const useThemeStore = create<ThemeState>((set) => ({
  dark: getInitialDark(),
  toggle: () =>
    set((state) => {
      const next = !state.dark
      localStorage.setItem('theme-dark', String(next))
      if (next) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      return { dark: next }
    }),
}))

export function initTheme() {
  const dark = getInitialDark()
  if (dark) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}
