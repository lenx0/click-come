import {
  Container, Grid, TextField, InputAdornment, Tabs, Tab, Box, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('categoria') ?? 'all';
  const [tab, setTab] = useState<string>(initial);
  const [search, setSearch] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data,
  });
  const { data: products = [] } = useQuery({
    queryKey: ['products', tab, search],
    queryFn: async () => (await api.get('/products', {
      params: { search, categoryId: tab !== 'all' ? tab : undefined },
    })).data.data,
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ mb: 3 }}>Cardápio</Typography>
      <TextField
        fullWidth placeholder="Buscar produto..." value={search}
        onChange={(e) => setSearch(e.target.value)}
        InputProps={{ startAdornment: (
          <InputAdornment position="start"><SearchIcon /></InputAdornment>
        ) }}
        sx={{ mb: 3 }}
      />
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={tab} onChange={(_, v) => { setTab(v); setParams(v === 'all' ? {} : { categoria: v }); }}
          variant="scrollable" scrollButtons="auto"
        >
          <Tab label="Todas" value="all" />
          {categories.map((c: any) => <Tab key={c.id} label={c.name} value={c.id} />)}
        </Tabs>
      </Box>
      <Grid container spacing={3}>
        {products.map((p: any) => (
          <Grid item xs={12} sm={6} md={4} key={p.id}>
            <ProductCard product={p} />
          </Grid>
        ))}
        {products.length === 0 && (
          <Grid item xs={12}>
            <Typography color="text.secondary" align="center">Nenhum produto encontrado.</Typography>
          </Grid>
        )}
      </Grid>
    </Container>
  );
}
