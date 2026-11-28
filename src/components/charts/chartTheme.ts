import { useTheme } from '../../context/ThemeContext';

// Recharts writes these straight into SVG attributes, where CSS variables do not
// resolve, so the colours are chosen per theme here.
export function useChartTheme() {
  const { resolved } = useTheme();
  return resolved === 'dark'
    ? {
        grid: 'rgba(148,163,184,0.12)',
        tick: '#8a9ab4',
        cursor: 'rgba(148,163,184,0.08)',
        tooltipBg: '#0f1a2f',
        tooltipBorder: 'rgba(148,163,184,0.2)',
        fg: '#e7eefb',
        primary: '#38bdf8',
        secondary: '#818cf8',
        positive: '#34d399',
        negative: '#fb7185',
      }
    : {
        grid: 'rgba(15,23,42,0.07)',
        tick: '#64748b',
        cursor: 'rgba(37,99,235,0.05)',
        tooltipBg: '#ffffff',
        tooltipBorder: '#e3e8f1',
        fg: '#0b1220',
        primary: '#2563eb',
        secondary: '#7c3aed',
        positive: '#059669',
        negative: '#e11d48',
      };
}

export const CHART_PALETTE = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#a78bfa', '#2dd4bf', '#94a3b8', '#fb923c'];
