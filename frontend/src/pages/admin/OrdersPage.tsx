import {
  Box, Button, Card, CardContent, Chip, Stack, Typography, MenuItem, Select,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '@/lib/api';
import { formatBRL, orderStatusLabels } from '@/lib/format';
import { getSocket } from '@/lib/socket';
import toast from 'react-hot-toast';

const STATUSES = ['RECEIVED','IN_PREPARATION','READY','OUT_FOR_DELIVERY','DELIVERED','FINISHED','CANCELED'];

export default function OrdersPage() {
  const qc = useQueryClient();
  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => (await api.get('/orders')).data.data,
    refetchInterval: 30_000,
  });

  useEffect(() => {
    const s = getSocket();
    s.emit('join:kitchen');
    const inv = () => qc.invalidateQueries({ queryKey: ['admin-orders'] });
    s.on('order:new', inv); s.on('order:update', inv);
    return () => { s.off('order:new', inv); s.off('order:update', inv); };
  }, [qc]);

  async function setStatus(id: string, status: string) {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('Status atualizado');
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
    } catch { toast.error('Erro'); }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Pedidos</Typography>
      <Stack gap={2}>
        {orders.map((o: any) => (
          <Card key={o.id}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap">
                <Box>
                  <Typography fontWeight={700}>#{o.number} · {o.customerName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {o.deliveryType === 'DELIVERY' ? 'Delivery' : 'Retirada'} ·
                    {' '}{new Date(o.createdAt).toLocaleString('pt-BR')}
                  </Typography>
                  <Typography variant="body2">
                    {o.items.length} item(s) · {formatBRL(o.total)}
                  </Typography>
                </Box>
                <Stack direction="row" gap={1} alignItems="center">
                  <Chip label={orderStatusLabels[o.status]} color={
                    o.status === 'CANCELED' ? 'error' :
                    o.status === 'FINISHED' || o.status === 'DELIVERED' ? 'success' : 'warning'
                  } />
                  <Select size="small" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                    {STATUSES.map(s => <MenuItem key={s} value={s}>{orderStatusLabels[s]}</MenuItem>)}
                  </Select>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
