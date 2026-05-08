import { Outlet, Link, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Box, Container, IconButton, Badge,
  Button, Stack, Typography, Avatar, Menu, MenuItem,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import { useState } from 'react';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';

export function CustomerLayout() {
  const items = useCartStore(s => s.items);
  const { user, logout } = useAuthStore();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const nav = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2 }}>
            <Stack direction="row" alignItems="center" gap={1} component={Link} to="/"
              sx={{ textDecoration: 'none', color: 'inherit' }}>
              <RestaurantMenuIcon color="primary" />
              <Typography variant="h6" fontWeight={800}>
                Click <span style={{ color: '#ff5722' }}>Come</span>
              </Typography>
            </Stack>
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" gap={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
              <Button component={Link} to="/" color="inherit">Início</Button>
              <Button component={Link} to="/cardapio" color="inherit">Cardápio</Button>
              {user && <Button component={Link} to="/meus-pedidos" color="inherit">Meus pedidos</Button>}
            </Stack>
            <IconButton component={Link} to="/carrinho">
              <Badge badgeContent={items.length} color="primary">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
            {user ? (
              <>
                <IconButton onClick={(e) => setAnchor(e.currentTarget)}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                    {user.name[0]}
                  </Avatar>
                </IconButton>
                <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
                  <MenuItem onClick={() => { setAnchor(null); nav('/meus-pedidos'); }}>
                    Meus pedidos
                  </MenuItem>
                  {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                    <MenuItem onClick={() => { setAnchor(null); nav('/admin'); }}>
                      Painel admin
                    </MenuItem>
                  )}
                  {user.role === 'KITCHEN' && (
                    <MenuItem onClick={() => { setAnchor(null); nav('/cozinha'); }}>Cozinha (KDS)</MenuItem>
                  )}
                  <MenuItem onClick={() => { setAnchor(null); logout(); nav('/'); }}>Sair</MenuItem>
                </Menu>
              </>
            ) : (
              <Button variant="contained" component={Link} to="/login">Entrar</Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ py: 4, mt: 6, bgcolor: '#212121', color: '#fff' }}>
        <Container maxWidth="lg">
          <Typography align="center" variant="body2">
            © {new Date().getFullYear()} Click Come — construído por <strong>Thiago Beraldo</strong>
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
