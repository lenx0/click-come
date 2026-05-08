import {
  AppBar, Box, Button, Card, CardContent, Container, Stack, Toolbar, Typography, Chip,
} from '@mui/material';
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { formatBRL } from '@/lib/format';

export default function DeliveryPage() {
  const qc = useQueryClient();
  const { data: orders = [] } = useQuery({
    queryKey: ['delivery'],
    queryFn: async () => (await api.get('/orders', {
      params: { status: 'OUT_FOR_DELIVERY' },
    })).data.data,
    refetchInterval: 15_000,
  });
  const { data: ready = [] } = useQuery({
    queryKey: ['delivery-ready'],
    queryFn: async () => (await api.get('/orders', { params: { status: 'READY' } })).data.data,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    const s = getSocket();
    s.emit('join:delivery');
    const inv = () => {
      qc.invalidateQueries({ queryKey: ['delivery'] });
      qc.invalidateQueries({ queryKey: ['delivery-ready'] });
    };
    s.on('order:update', inv); s.on('order:new', inv);
    return () => { s.off('order:update', inv); s.off('order:new', inv); };
  }, [qc]);

  async function pickup(id: string) {
    await api.patch(`/orders/${id}/status`, { status: 'OUT_FOR_DELIVERY' });
    qc.invalidateQueries({ queryKey: ['delivery'] });
    qc.invalidateQueries({ queryKey: ['delivery-ready'] });
  }
  async function complete(id: string) {
    await api.patch(`/orders/${id}/status`, { status: 'DELIVERED' });
    qc.invalidateQueries({ queryKey: ['delivery'] });
  }

  function OrderCard({ o, action }: { o: any; action: React.ReactNode }) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontWeight={700}>#{o.number} · {o.customerName}</Typography>
            <Chip size="small" label={formatBRL(o.total)} />
          </Stack>
          {o.address && (
            <Typography variant="body2" color="text.secondary">
              {o.address.street}, {o.address.number} — {o.address.district}, {o.address.city}
            </Typography>
          )}
          <Typography variant="body2" sx={{ mt: 1 }}>📞 {o.customerPhone}</Typography>
          <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>{action}</Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fafafa' }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" fontWeight={800}>Entregas</Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Aguardando retirada</Typography>
        <Stack gap={2} sx={{ mb: 4 }}>
          {ready.filter((o: any) => o.deliveryType === 'DELIVERY').map((o: any) => (
            <OrderCard key={o.id} o={o}
              action={<Button variant="contained" onClick={() => pickup(o.id)}>Retirar para entrega</Button>}
            />
          ))}
        </Stack>

        <Typography variant="h5" sx={{ mb: 2 }}>Em rota</Typography>
        <Stack gap={2}>
          {orders.map((o: any) => (
            <OrderCard key={o.id} o={o}
              action={<Button variant="contained" color="success" onClick={() => complete(o.id)}>Marcar entregue</Button>}
            />
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
