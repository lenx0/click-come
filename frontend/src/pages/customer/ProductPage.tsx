import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Container, Grid, Typography, Box, Stack, Button, IconButton,
  Card, CardContent, Checkbox, FormControlLabel, TextField, Divider, Skeleton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useCartStore } from '@/store/cart';
import { formatBRL } from '@/lib/format';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { slug } = useParams();
  const nav = useNavigate();
  const add = useCartStore(s => s.add);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await api.get(`/products/${slug}`)).data.data,
    enabled: !!slug,
  });

  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [selected, setSelected] = useState<Record<string, number>>({});

  if (isLoading || !product) return (
    <Container sx={{ py: 4 }}><Skeleton height={400} /></Container>
  );

  const unitPrice = Number(product.promoPrice ?? product.price);
  const additionals = product.additionals ?? [];

  const addsTotal = additionals.reduce((s: number, pa: any) => {
    const q = selected[pa.additionalId] ?? 0;
    return s + Number(pa.additional.price) * q;
  }, 0);
  const total = (unitPrice + addsTotal) * qty;

  function addToCart() {
    const adds = additionals
      .filter((pa: any) => (selected[pa.additionalId] ?? 0) > 0)
      .map((pa: any) => ({
        additionalId: pa.additionalId,
        name: pa.additional.name,
        price: Number(pa.additional.price),
        quantity: selected[pa.additionalId],
      }));
    add({
      id: crypto.randomUUID(),
      productId: product.id,
      name: product.name,
      unitPrice,
      quantity: qty,
      notes,
      image: product.image,
      additionals: adds,
    });
    toast.success('Adicionado ao carrinho');
    nav('/carrinho');
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Box sx={{
            borderRadius: 4, height: 400,
            background: product.image
              ? `url(${product.image}) center/cover`
              : 'linear-gradient(135deg,#ffe0b2,#ffab91)',
            display: 'grid', placeItems: 'center', fontSize: 160,
          }}>
            {!product.image && '🍔'}
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="h3" sx={{ mb: 1 }}>{product.name}</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>{product.description}</Typography>
          {product.ingredients && (
            <Typography variant="body2" sx={{ mb: 2 }}>
              <strong>Ingredientes:</strong> {product.ingredients}
            </Typography>
          )}
          <Typography variant="h4" color="primary" fontWeight={800} sx={{ mb: 3 }}>
            {formatBRL(unitPrice)}
          </Typography>

          {additionals.length > 0 && (
            <Card sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>Adicionais</Typography>
                <Stack>
                  {additionals.map((pa: any) => {
                    const q = selected[pa.additionalId] ?? 0;
                    return (
                      <Stack key={pa.additionalId} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 1 }}>
                        <Box>
                          <Typography>{pa.additional.name}</Typography>
                          <Typography variant="body2" color="primary">
                            + {formatBRL(pa.additional.price)}
                          </Typography>
                        </Box>
                        <Stack direction="row" alignItems="center">
                          <IconButton size="small" disabled={q === 0}
                            onClick={() => setSelected(s => ({ ...s, [pa.additionalId]: Math.max(0, q - 1) }))}>
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                          <Typography sx={{ width: 24, textAlign: 'center' }}>{q}</Typography>
                          <IconButton size="small" disabled={q >= (pa.maxQuantity ?? 1)}
                            onClick={() => setSelected(s => ({ ...s, [pa.additionalId]: q + 1 }))}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </Stack>
                    );
                  })}
                </Stack>
              </CardContent>
            </Card>
          )}

          <TextField
            fullWidth multiline rows={2} label="Observações"
            placeholder="Ex: tirar cebola, ponto da carne..."
            value={notes} onChange={(e) => setNotes(e.target.value)}
            sx={{ mb: 2 }}
          />

          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center">
              <IconButton onClick={() => setQty(q => Math.max(1, q - 1))}><RemoveIcon /></IconButton>
              <Typography sx={{ width: 32, textAlign: 'center', fontWeight: 700 }}>{qty}</Typography>
              <IconButton onClick={() => setQty(q => q + 1)}><AddIcon /></IconButton>
            </Stack>
            <Button size="large" variant="contained" onClick={addToCart}>
              Adicionar · {formatBRL(total)}
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
