import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#ff5722', dark: '#e64a19', light: '#ff8a65', contrastText: '#fff' },
    secondary: { main: '#212121' },
    background: { default: '#fafafa', paper: '#ffffff' },
    success: { main: '#2e7d32' },
    warning: { main: '#ed6c02' },
    error: { main: '#d32f2f' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 800, letterSpacing: -1 },
    h2: { fontWeight: 800, letterSpacing: -0.5 },
    h3: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, paddingInline: 18, paddingBlock: 10 },
        containedPrimary: {
          boxShadow: '0 6px 20px rgba(255,87,34,0.3)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          boxShadow: '0 4px 24px rgba(0,0,0,0.05)',
          transition: 'transform .2s, box-shadow .2s',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { background: '#ffffff', color: '#212121', boxShadow: 'none', borderBottom: '1px solid #eee' },
      },
    },
  },
});
