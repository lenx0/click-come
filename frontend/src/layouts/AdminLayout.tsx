import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, Divider, Stack, IconButton,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import ReceiptIcon from '@mui/icons-material/Receipt';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuthStore } from '@/store/auth';

const drawerWidth = 240;
const items = [
  { to: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
  { to: '/admin/produtos', label: 'Produtos', icon: <RestaurantIcon /> },
  { to: '/admin/pedidos', label: 'Pedidos', icon: <ReceiptIcon /> },
  { to: '/admin/cupons', label: 'Cupons', icon: <LocalOfferIcon /> },
  { to: '/admin/usuarios', label: 'Usuários', icon: <PeopleIcon /> },
];

export function AdminLayout() {
  const loc = useLocation();
  const logout = useAuthStore(s => s.logout);

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: t => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" fontWeight={800}>
            Click Come · <span style={{ color: '#ff5722' }}>Admin</span>
          </Typography>
          <Box sx={{ flex: 1 }} />
          <IconButton onClick={logout}><LogoutIcon /></IconButton>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" sx={{
        width: drawerWidth, flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
      }}>
        <Toolbar />
        <Stack sx={{ overflow: 'auto', p: 1 }}>
          <List>
            {items.map(it => (
              <ListItemButton
                key={it.to} component={Link} to={it.to}
                selected={loc.pathname === it.to}
                sx={{ borderRadius: 2, mb: .5 }}
              >
                <ListItemIcon>{it.icon}</ListItemIcon>
                <ListItemText primary={it.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
        </Stack>
      </Drawer>
      <Box component="main" sx={{ flex: 1, p: 3, mt: 8, bgcolor: '#fafafa', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
