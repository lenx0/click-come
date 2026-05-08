import {
  Container, Typography, Card, CardContent, Stack, TextField, Button,
  RadioGroup, FormControlLabel, Radio, FormLabel, Divider,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { api } from '@/lib/api';
import { formatBRL } from '@/lib/format';

const schema = z.object({
  customerName: z.string().min(2, 'Informe seu nome'),
  customerPhone: z.string().min(8, 'Informe seu telefone'),
  deliveryType: z.enum(['DELIVERY', 'PICKUP']),
  paymentMethod: z.enum(['PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH']),
  notes: z.string().optional(),
  changeFor: z.coerce.number().optional(),
  zip: z.string().optional(),
  street: z.string().optional(),
  number: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function CheckoutPage() {
  const { items, subtotal, couponCode, discount, clear } = useCartStore();
  const { user } = useAuthStore();
  const nav = useNavigate();

  const sub = subtotal();
  const deliveryFee = 7;

  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } =
    useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: {
        customerName: user?.name ?? '',
        customerPhone: '',
        deliveryType: 'DELIVERY',
        paymentMethod: 'PIX',
      },
    });

  const deliveryType = watch('deliveryType');
  const paymentMethod = watch('paymentMethod');
  const fee = deliveryType === 'DELIVERY' ? deliveryFee : 0;
  const total = Math.max(0, sub + fee - discount);

  async function onSubmit(data: FormData) {
    if (items.length === 0) { toast.error('Carrinho vazio'); return; }
    try {
      const payload: any = {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        deliveryType: data.deliveryType,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
        couponCode,
        changeFor: data.changeFor,
        items: items.map(i => ({
          productId: i.productId,
          quantity: i.quantity,
          notes: i.notes,
          additionals: i.additionals.map(a => ({
            additionalId: a.additionalId, quantity: a.quantity,
          })),
        })),
      };
      const endpoint = user ? '/orders' : '/orders/public';
      const { data: resp } = await api.post(endpoint, payload);
      clear();
      toast.success('Pedido enviado!');
      nav(`/pedido/${resp.data.id}`);
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? 'Erro ao enviar pedido');
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ mb: 3 }}>Finalizar pedido</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Seus dados</Typography>
            <Stack gap={2}>
              <TextField label="Nome completo" {...register('customerName')}
                error={!!errors.customerName} helperText={errors.customerName?.message} />
              <TextField label="Telefone (WhatsApp)" {...register('customerPhone')}
                error={!!errors.customerPhone} helperText={errors.customerPhone?.message} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <FormLabel>Tipo de entrega</FormLabel>
            <Controller name="deliveryType" control={control} render={({ field }) => (
              <RadioGroup row {...field}>
                <FormControlLabel value="DELIVERY" control={<Radio />} label="Delivery" />
                <FormControlLabel value="PICKUP" control={<Radio />} label="Retirada" />
              </RadioGroup>
            )} />
            {deliveryType === 'DELIVERY' && (
              <Stack gap={2} sx={{ mt: 2 }}>
                <Stack direction="row" gap={2}>
                  <TextField label="CEP" {...register('zip')} sx={{ flex: 1 }} />
                  <TextField label="Cidade" {...register('city')} sx={{ flex: 1 }} />
                  <TextField label="UF" {...register('state')} sx={{ width: 80 }} />
                </Stack>
                <TextField label="Rua" {...register('street')} />
                <Stack direction="row" gap={2}>
                  <TextField label="Número" {...register('number')} sx={{ width: 120 }} />
                  <TextField label="Bairro" {...register('district')} sx={{ flex: 1 }} />
                </Stack>
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <FormLabel>Pagamento</FormLabel>
            <Controller name="paymentMethod" control={control} render={({ field }) => (
              <RadioGroup row {...field}>
                <FormControlLabel value="PIX" control={<Radio />} label="PIX" />
                <FormControlLabel value="CREDIT_CARD" control={<Radio />} label="Crédito" />
                <FormControlLabel value="DEBIT_CARD" control={<Radio />} label="Débito" />
                <FormControlLabel value="CASH" control={<Radio />} label="Dinheiro" />
              </RadioGroup>
            )} />
            {paymentMethod === 'CASH' && (
              <TextField label="Troco para" type="number" sx={{ mt: 2 }} {...register('changeFor')} />
            )}
          </CardContent>
        </Card>

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1 }}>Resumo</Typography>
            <Stack gap={.5}>
              <Stack direction="row" justifyContent="space-between">
                <Typography>Subtotal</Typography><Typography>{formatBRL(sub)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography>Entrega</Typography><Typography>{formatBRL(fee)}</Typography>
              </Stack>
              {discount > 0 && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="success.main">Desconto</Typography>
                  <Typography color="success.main">- {formatBRL(discount)}</Typography>
                </Stack>
              )}
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6" color="primary">{formatBRL(total)}</Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Button fullWidth size="large" type="submit" variant="contained" disabled={isSubmitting}>
          Confirmar pedido
        </Button>
      </form>
    </Container>
  );
}
