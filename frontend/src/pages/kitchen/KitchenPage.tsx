import {
  AppBar, Box, Button, Card, CardContent, Chip, Container, Grid,
  Stack, Toolbar, Typography, IconButton,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/auth';
import toast from 'react-hot-toast';

const COLUMNS = [
  { key: 'RECEIVED', label: '🆕 Recebidos', next: 'IN_PREPARATION', nextLabel: 'Iniciar preparo' },
  { key: 'IN_PREPARATION', label: '🍳 Em preparo', next: 'READY', nextLabel: 'Marcar pronto' },
  { key: 'READY', label: '✅ Prontos', next: 'OUT_FOR_DELIVERY', nextLabel: 'Saiu para entrega' },
] as const;

function elapsedMin(date: string) {
  return Math.floor((Date.now() - new Date(date).getTime()) / 60000);
}

export default function KitchenPage() {
  const qc = useQueryClient();
  const logout = useAuthStore(s => s.logout);
  const [, force] = useState(0);

  const { data: orders = [] } = useQuery({
    queryKey: ['kitchen'],
    queryFn: async () => (await api.get('/orders/kitchen')).data.data,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    const t = setInterval(() => force(x => x + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const s = getSocket();
    s.emit('join:kitchen');
    const onNew = () => {
      qc.invalidateQueries({ queryKey: ['kitchen'] });
      try { new Audio('/notify.mp3').play().catch(() => {}); } catch {}
      toast('Novo pedido!', { icon: '🔔' });
    };
    const onUp = () => qc.invalidateQueries({ queryKey: ['kitchen'] });
    s.on('order:new', onNew); s.on('order:update', onUp);
    return () => { s.off('order:new', onNew); s.off('order:update', onUp); };
  }, [qc]);

  async function move(id: string, status: string) {
    await api.patch(`/orders/${id}/status`, { status });
    qc.invalidateQueries({ queryKey: ['kitchen'] });
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#1a1a1a', color: '#fff' }}>
      <AppBar position="sticky" sx={{ bgcolor: '#000' }}>
        <Toolbar>
          <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>
            Click Come · <span style={{ color: '#ff5722' }}>KDS</span>
          </Typography>
          <IconButton color="inherit" onClick={logout}><LogoutIcon /></IconButton>
        </Toolbar>
      </AppBar>
      <Container maxWidth={false} sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {COLUMNS.map(col => {
            const list = orders.filter((o: any) => o.status === col.key);
            return (
              <Grid item xs={12} md={4} key={col.key}>
                <Typography variant="h5" sx={{ mb: 2 }}>{col.label} ({list.length})</Typography>
                <Stack gap={2}>
                  {list.map((o: any) => {
                    const min = elapsedMin(o.receivedAt ?? o.createdAt);
                    const late = min >= 20;
                    return (
                      <Card key={o.id} sx={{
                        bgcolor: late ? '#5a1f1f' : '#2a2a2a', color: '#fff',
                        border: late ? '2px solid #ff5252' : 'none',
                      }}>
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6" fontWeight={800}>#{o.number}</Typography>
                            <Chip label={`${min} min`} size="small"
                              color={late ? 'error' : 'warning'} />
                          </Stack>
                          <Typography variant="body2" sx={{ opacity: .8 }}>{o.customerName}</Typography>
                          <Box sx={{ my: 1.5 }}>
                            {o.items.map((it: any) => (
                              <Box key={it.id} sx={{ mb: 1 }}>
                                <Typography>{it.quantity}x {it.productName}</Typography>
                                {it.additionals?.length > 0 && (
                                  <Typography variant="body2" sx={{ opacity: .7, pl: 2 }}>
                                    + {it.additionals.map((a: any) => `${a.quantity}x ${a.name}`).join(', ')}
                                  </Typography>
                                )}
                                {it.notes && (
                                  <Typography variant="body2" sx={{ color: '#ffab40', pl: 2 }}>
                                    Obs: {it.notes}
                                  </Typography>
                                )}
                              </Box>
                            ))}
                          </Box>
                          <Stack direction="row" gap={1}>
                            <Button fullWidth variant="contained" size="small"
                              onClick={() => move(o.id, col.next)}>
                              {col.nextLabel}
                            </Button>
                            {col.key === 'RECEIVED' && (
                              <Button color="error" size="small"
                                onClick={() => move(o.id, 'CANCELED')}>
                                Cancelar
                              </Button>
                            )}
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {list.length === 0 && (
                    <Typography sx={{ opacity: .5, textAlign: 'center', py: 4 }}>
                      Nenhum pedido
                    </Typography>
                  )}
                </Stack>
              </Grid>
            );
          })}
        </Grid>
      </Container>
    </Box>
  );
}
