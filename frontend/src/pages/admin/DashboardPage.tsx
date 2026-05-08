import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { BarChart } from '@mui/x-charts/BarChart';
import { api } from '@/lib/api';
import { formatBRL } from '@/lib/format';

function Stat({ label, value, color = 'primary.main' }: any) {
  return (
    <Card>
      <CardContent>
        <Typography variant="overline" color="text.secondary">{label}</Typography>
        <Typography variant="h4" fontWeight={800} sx={{ color }}>{value}</Typography>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get('/dashboard')).data.data,
    refetchInterval: 30_000,
  });

  if (!data) return null;
  const days = (data.revenueByDay ?? []) as Array<{ day: string; total: number }>;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Dashboard</Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}><Stat label="Pedidos hoje" value={data.ordersCount} /></Grid>
        <Grid item xs={12} sm={4}><Stat label="Faturamento" value={formatBRL(data.revenue)} color="success.main" /></Grid>
        <Grid item xs={12} sm={4}><Stat label="Ticket médio" value={formatBRL(data.avgTicket)} color="warning.main" /></Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Receita por dia</Typography>
              {days.length > 0 ? (
                <BarChart
                  height={300}
                  xAxis={[{ scaleType: 'band', data: days.map(d => new Date(d.day).toLocaleDateString('pt-BR')) }]}
                  series={[{ data: days.map(d => Number(d.total)), label: 'R$', color: '#ff5722' }]}
                />
              ) : (
                <Typography color="text.secondary">Sem dados.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Top produtos</Typography>
              {data.topProducts?.map((p: any) => (
                <Box key={p.name} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                  <Typography>{p.name}</Typography>
                  <Typography fontWeight={700}>{p.sold}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
