import { Container, Typography, Card, CardContent, Stack, Chip, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatBRL, orderStatusLabels } from '@/lib/format';

export default function MyOrdersPage() {
  const { data: orders = [] } = useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: async () => (await api.get('/orders/mine')).data.data,
  });

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ mb: 3 }}>Meus pedidos</Typography>
      {orders.length === 0 && (
        <Typography color="text.secondary">Você ainda não fez pedidos.</Typography>
      )}
      <Stack gap={2}>
        {orders.map((o: any) => (
          <Card key={o.id}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack>
                  <Typography fontWeight={700}>Pedido #{o.number}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(o.createdAt).toLocaleString('pt-BR')}
                  </Typography>
                </Stack>
                <Chip label={orderStatusLabels[o.status]} color="warning" />
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                <Typography>{formatBRL(o.total)}</Typography>
                <Button component={Link} to={`/pedido/${o.id}`}>Acompanhar</Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
}
