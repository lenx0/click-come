import { Box, Button, Container, Stack, Typography, Grid, Card, CardActionArea, CardContent } from '@mui/material';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';

export default function HomePage() {
  const { data: featured = [] } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => (await api.get('/products', { params: { featured: true } })).data.data,
  });
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data,
  });
  const { data: top = [] } = useQuery({
    queryKey: ['products', 'top'],
    queryFn: async () => (await api.get('/products/top')).data.data,
  });

  return (
    <Box>
      {/* HERO */}
      <Box sx={{
        position: 'relative',
        background: 'linear-gradient(135deg,#ff5722 0%,#ff8a65 100%)',
        color: '#fff', py: { xs: 8, md: 12 }, overflow: 'hidden',
      }}>
        <Container maxWidth="lg">
          <Grid container alignItems="center" spacing={4}>
            <Grid item xs={12} md={7} className="fadeUp">
              <Typography variant="overline">Hambúrguer artesanal · entrega rápida</Typography>
              <Typography variant="h2" sx={{ mb: 2, fontSize: { xs: 38, md: 56 } }}>
                Sabor que <br/>você <span style={{ textDecoration: 'underline' }}>clica</span> e vem.
              </Typography>
              <Typography sx={{ mb: 3, opacity: .95, fontSize: 18 }}>
                Peça em segundos. Acompanhe em tempo real.
              </Typography>
              <Stack direction="row" gap={2} flexWrap="wrap">
                <Button component={Link} to="/cardapio" size="large" variant="contained"
                  sx={{ bgcolor: '#fff', color: '#ff5722', '&:hover': { bgcolor: '#fef3ec' } }}>
                  Ver cardápio
                </Button>
                <Button component={Link} to="/cardapio" size="large" variant="outlined"
                  sx={{ color: '#fff', borderColor: '#fff' }}>
                  Promoções
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={5} sx={{ textAlign: 'center' }}>
              <Box sx={{
                width: { xs: 240, md: 360 }, height: { xs: 240, md: 360 },
                borderRadius: '50%', mx: 'auto',
                background: 'radial-gradient(circle at 30% 30%,#fff,#ffd5c2 60%,transparent 70%)',
                display: 'grid', placeItems: 'center', fontSize: { xs: 120, md: 180 },
              }}>🍔</Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CATEGORIAS */}
      <Container maxWidth="lg" sx={{ mt: 6 }}>
        <Typography variant="h4" sx={{ mb: 3 }}>Categorias</Typography>
        <Grid container spacing={2}>
          {categories.map((c: any) => (
            <Grid item xs={6} sm={4} md={3} key={c.id}>
              <Card>
                <CardActionArea component={Link} to={`/cardapio?categoria=${c.id}`}>
                  <CardContent>
                    <Typography variant="h6">{c.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {c.description ?? 'Confira nossas opções'}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* DESTAQUES */}
      <Container maxWidth="lg" sx={{ mt: 8 }}>
        <Typography variant="h4" sx={{ mb: 3 }}>⭐ Destaques</Typography>
        <Grid container spacing={3}>
          {featured.map((p: any) => (
            <Grid item xs={12} sm={6} md={4} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* MAIS VENDIDOS */}
      {top.length > 0 && (
        <Container maxWidth="lg" sx={{ mt: 8, mb: 8 }}>
          <Typography variant="h4" sx={{ mb: 3 }}>🔥 Mais vendidos</Typography>
          <Grid container spacing={3}>
            {top.map((p: any) => (
              <Grid item xs={12} sm={6} md={4} key={p.id}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        </Container>
      )}
    </Box>
  );
}
