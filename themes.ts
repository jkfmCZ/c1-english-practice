export type ThemeId = 'indigo' | 'pink' | 'lavender' | 'emerald' | 'sunset' | 'ocean';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  swatch: string;
  vars: {
    '--theme-accent': string;
    '--theme-accent-hover': string;
    '--theme-accent-soft': string;
    '--theme-accent-soft-hover': string;
    '--theme-accent-soft-text': string;
    '--theme-accent-border': string;
    '--theme-gradient-from': string;
    '--theme-gradient-to': string;
    '--theme-text-gradient-from': string;
    '--theme-text-gradient-to': string;
    '--theme-sidebar-bg': string;
    '--theme-sidebar-surface': string;
    '--theme-sidebar-surface-hover': string;
    '--theme-sidebar-border': string;
    '--theme-sidebar-muted': string;
    '--theme-page-bg': string;
    '--theme-card-border': string;
    '--theme-ring': string;
  };
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  indigo: {
    id: 'indigo',
    name: 'Indigo',
    swatch: '#4f46e5',
    vars: {
      '--theme-accent': '#4f46e5',
      '--theme-accent-hover': '#4338ca',
      '--theme-accent-soft': '#eef2ff',
      '--theme-accent-soft-hover': '#e0e7ff',
      '--theme-accent-soft-text': '#4338ca',
      '--theme-accent-border': '#a5b4fc',
      '--theme-gradient-from': '#4f46e5',
      '--theme-gradient-to': '#0891b2',
      '--theme-text-gradient-from': '#818cf8',
      '--theme-text-gradient-to': '#22d3ee',
      '--theme-sidebar-bg': '#0f172a',
      '--theme-sidebar-surface': '#1e293b',
      '--theme-sidebar-surface-hover': '#334155',
      '--theme-sidebar-border': '#1e293b',
      '--theme-sidebar-muted': '#94a3b8',
      '--theme-page-bg': '#f8fafc',
      '--theme-card-border': '#e2e8f0',
      '--theme-ring': 'rgba(79, 70, 229, 0.35)'
    }
  },
  pink: {
    id: 'pink',
    name: 'Rose Pink',
    swatch: '#ec4899',
    vars: {
      '--theme-accent': '#db2777',
      '--theme-accent-hover': '#be185d',
      '--theme-accent-soft': '#fce7f3',
      '--theme-accent-soft-hover': '#fbcfe8',
      '--theme-accent-soft-text': '#be185d',
      '--theme-accent-border': '#f9a8d4',
      '--theme-gradient-from': '#ec4899',
      '--theme-gradient-to': '#f43f5e',
      '--theme-text-gradient-from': '#f9a8d4',
      '--theme-text-gradient-to': '#fda4af',
      '--theme-sidebar-bg': '#3b0d25',
      '--theme-sidebar-surface': '#561537',
      '--theme-sidebar-surface-hover': '#6f1d48',
      '--theme-sidebar-border': '#5c183c',
      '--theme-sidebar-muted': '#f5b8d5',
      '--theme-page-bg': '#fff5f8',
      '--theme-card-border': '#fbcfe8',
      '--theme-ring': 'rgba(219, 39, 119, 0.35)'
    }
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    swatch: '#8b5cf6',
    vars: {
      '--theme-accent': '#7c3aed',
      '--theme-accent-hover': '#6d28d9',
      '--theme-accent-soft': '#f3e8ff',
      '--theme-accent-soft-hover': '#e9d5ff',
      '--theme-accent-soft-text': '#6d28d9',
      '--theme-accent-border': '#c4b5fd',
      '--theme-gradient-from': '#7c3aed',
      '--theme-gradient-to': '#c026d3',
      '--theme-text-gradient-from': '#c4b5fd',
      '--theme-text-gradient-to': '#f0abfc',
      '--theme-sidebar-bg': '#1e1136',
      '--theme-sidebar-surface': '#2f1c52',
      '--theme-sidebar-surface-hover': '#41276e',
      '--theme-sidebar-border': '#341f5a',
      '--theme-sidebar-muted': '#c4b5fd',
      '--theme-page-bg': '#faf7ff',
      '--theme-card-border': '#e9d5ff',
      '--theme-ring': 'rgba(124, 58, 237, 0.35)'
    }
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    swatch: '#10b981',
    vars: {
      '--theme-accent': '#059669',
      '--theme-accent-hover': '#047857',
      '--theme-accent-soft': '#d1fae5',
      '--theme-accent-soft-hover': '#a7f3d0',
      '--theme-accent-soft-text': '#047857',
      '--theme-accent-border': '#6ee7b7',
      '--theme-gradient-from': '#059669',
      '--theme-gradient-to': '#0d9488',
      '--theme-text-gradient-from': '#6ee7b7',
      '--theme-text-gradient-to': '#5eead4',
      '--theme-sidebar-bg': '#072a22',
      '--theme-sidebar-surface': '#0d3f33',
      '--theme-sidebar-surface-hover': '#145646',
      '--theme-sidebar-border': '#10473a',
      '--theme-sidebar-muted': '#a7f3d0',
      '--theme-page-bg': '#f3fcf8',
      '--theme-card-border': '#cceee0',
      '--theme-ring': 'rgba(5, 150, 105, 0.35)'
    }
  },
  sunset: {
    id: 'sunset',
    name: 'Coral Sunset',
    swatch: '#f97316',
    vars: {
      '--theme-accent': '#ea580c',
      '--theme-accent-hover': '#c2410c',
      '--theme-accent-soft': '#ffedd5',
      '--theme-accent-soft-hover': '#fed7aa',
      '--theme-accent-soft-text': '#c2410c',
      '--theme-accent-border': '#fdba74',
      '--theme-gradient-from': '#ea580c',
      '--theme-gradient-to': '#f59e0b',
      '--theme-text-gradient-from': '#fdba74',
      '--theme-text-gradient-to': '#fde047',
      '--theme-sidebar-bg': '#2b150b',
      '--theme-sidebar-surface': '#432112',
      '--theme-sidebar-surface-hover': '#5a2e1a',
      '--theme-sidebar-border': '#4a2515',
      '--theme-sidebar-muted': '#fed7aa',
      '--theme-page-bg': '#fffaf5',
      '--theme-card-border': '#fed7aa',
      '--theme-ring': 'rgba(234, 88, 12, 0.35)'
    }
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    swatch: '#0ea5e9',
    vars: {
      '--theme-accent': '#0284c7',
      '--theme-accent-hover': '#0369a1',
      '--theme-accent-soft': '#e0f2fe',
      '--theme-accent-soft-hover': '#bae6fd',
      '--theme-accent-soft-text': '#0369a1',
      '--theme-accent-border': '#7dd3fc',
      '--theme-gradient-from': '#0284c7',
      '--theme-gradient-to': '#06b6d4',
      '--theme-text-gradient-from': '#7dd3fc',
      '--theme-text-gradient-to': '#67e8f9',
      '--theme-sidebar-bg': '#092136',
      '--theme-sidebar-surface': '#113352',
      '--theme-sidebar-surface-hover': '#19466e',
      '--theme-sidebar-border': '#133a5c',
      '--theme-sidebar-muted': '#bae6fd',
      '--theme-page-bg': '#f2f9fe',
      '--theme-card-border': '#cde8f9',
      '--theme-ring': 'rgba(2, 132, 199, 0.35)'
    }
  }
};

export const THEME_LIST: ThemePalette[] = Object.values(THEMES);

export const applyThemeToDocument = (themeId: ThemeId) => {
  const palette = THEMES[themeId] || THEMES.indigo;
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  Object.entries(palette.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
};
