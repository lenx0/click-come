import {
  Container, Typography, Stack, Card, CardContent, IconButton, Box,
  Divider, Button, TextField, InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore, cartItemTotal } from '@/store/cart';
import { formatBRL } from '@/lib/format';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function CartPage() {
  const { items, setQty, remove, subtotal, couponCode, discount, setCoupon } = useCartStore();
  const [code, setCode] = useState(couponCode ?? '');
  const nav = useNavigate();

  const sub = subtotal();
  const total = Math.max(0, sub - discount);

  async function applyCoupon() {
    if (!code) { setCoupon(undefined, 0); return; }
    try {
      const { data } = await api.get(`/coupons/validate/${code}/${sub}`);
      setCoupon(data.data.code, data.data.discount);
      toast.success(`Cupom aplicado: -${formatBRL(data.data.discount)}`);
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? 'Cupom inválido');
      setCoupon(undefined, 0);
    }
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ mb: 2 }}>Seu carrinho está vazio 🛒</Typography>
        <Button component={Link} to="/cardapio" variant="contained" size="large">Ver cardápio</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ mb: 3 }}>Carrinho</Typography>
      <Stack gap={2}>
        {items.map((i) => (
          <Card key={i.id}>
            <CardContent>
              <Stack direction="row" gap={2} alignItems="flex-start">
                <Box sx={{
                  width: 80, height: 80, borderRadius: 2,
                  background: 'linear-gradient(135deg,#ffe0b2,#ffab91)',
                  display: 'grid', placeItems: 'center', fontSize: 40, flexShrink: 0,
                }}>🍔</Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontWeight={700}>{i.name}</Typography>
                  {i.additionals.length > 0 && (
                    <Typography variant="body2" color="text.secondary">
                      {i.additionals.map(a => `${a.quantity}x ${a.name}`).join(', ')}
                    </Typography>
                  )}
                  {i.notes && (
                    <Typography variant="body2" color="text.secondary">Obs: {i.notes}</Typography>
                  )}
                  <Typography variant="body2" color="primary" sx={{ mt: .5 }}>
                    {formatBRL(cartItemTotal(i))}
                  </Typography>
                </Box>
                <Stack alignItems="flex-end">
                  <IconButton color="error" onClick={() => remove(i.id)}><DeleteIcon /></IconButton>
                  <Stack direction="row" alignItems="center">
                    <IconButton size="small" onClick={() => setQty(i.id, i.quantity - 1)}>
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography sx={{ width: 24, textAlign: 'center' }}>{i.quantity}</Typography>
                    <IconButton size="small" onClick={() => setQty(i.id, i.quantity + 1)}>
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Stack direction="row" gap={2}>
            <TextField fullWidth size="small" placeholder="Cupom de desconto"
              value={code} onChange={(e) => setCode(e.target.value)} />
            <Button variant="outlined" onClick={applyCoupon}>Aplicar</Button>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Stack gap={1}>
            <Stack direction="row" justifyContent="space-between">
              <Typography>Subtotal</Typography>
              <Typography>{formatBRL(sub)}</Typography>
            </Stack>
            {discount > 0 && (
              <Stack direction="row" justifyContent="space-between">
                <Typography color="success.main">Desconto ({couponCode})</Typography>
                <Typography color="success.main">- {formatBRL(discount)}</Typography>
              </Stack>
            )}
            <Divider />
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6" color="primary">{formatBRL(total)}</Typography>
            </Stack>
          </Stack>
          <Button fullWidth size="large" variant="contained" sx={{ mt: 2 }}
            onClick={() => nav('/checkout')}>
            Finalizar pedido
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}
