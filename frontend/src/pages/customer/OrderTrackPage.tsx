import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container, Typography, Stepper, Step, StepLabel, Card, CardContent,
  Stack, Box, Chip, Skeleton,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { formatBRL, orderStatusLabels } from '@/lib/format';

const steps = ['RECEIVED', 'IN_PREPARATION', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrderTrackPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await api.get(`/orders/${id}`)).data.data,
    enabled: !!id, refetchInterval: 15_000,
  });

  useEffect(() => { if (data) setOrder(data); }, [data]);

  useEffect(() => {
    if (!id) return;
    const s = getSocket();
    s.emit('join:order', id);
    const onUpdate = (o: any) => { if (o.id === id) setOrder((curr: any) => ({ ...curr, ...o })); };
    s.on('order:update', onUpdate);
    return () => { s.off('order:update', onUpdate); };
  }, [id]);

  if (isLoading || !order) return <Container sx={{ py: 4 }}><Skeleton height={300} /></Container>;

  const activeStep = order.status === 'CANCELED'
    ? -1
    : steps.indexOf(order.deliveryType === 'PICKUP' && order.status === 'READY' ? 'DELIVERED' : order.status);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">Pedido #{order.number}</Typography>
        <Chip label={orderStatusLabels[order.status]} color={
          order.status === 'CANCELED' ? 'error' :
          order.status === 'DELIVERED' || order.status === 'FINISHED' ? 'success' : 'warning'
        }/>
      </Stack>

      {order.status !== 'CANCELED' && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} alternativeLabel>
              {steps.map((s) => (
                <Step key={s}><StepLabel>{orderStatusLabels[s]}</StepLabel></Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Itens</Typography>
          <Stack gap={1}>
            {order.items.map((it: any) => (
              <Box key={it.id}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography>{it.quantity}x {it.productName}</Typography>
                  <Typography>{formatBRL(it.total)}</Typography>
                </Stack>
                {it.additionals?.length > 0 && (
                  <Typography variant="body2" color="text.secondary">
                    + {it.additionals.map((a: any) => `${a.quantity}x ${a.name}`).join(', ')}
                  </Typography>
                )}
                {it.notes && <Typography variant="body2" color="text.secondary">Obs: {it.notes}</Typography>}
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack gap={.5}>
            <Stack direction="row" justifyContent="space-between">
              <Typography>Subtotal</Typography><Typography>{formatBRL(order.subtotal)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography>Entrega</Typography><Typography>{formatBRL(order.deliveryFee)}</Typography>
            </Stack>
            {Number(order.discount) > 0 && (
              <Stack direction="row" justifyContent="space-between">
                <Typography color="success.main">Desconto</Typography>
                <Typography color="success.main">- {formatBRL(order.discount)}</Typography>
              </Stack>
            )}
            <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6" color="primary">{formatBRL(order.total)}</Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
