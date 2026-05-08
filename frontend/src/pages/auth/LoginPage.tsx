import { Container, Card, CardContent, Stack, TextField, Typography, Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});
type Form = z.infer<typeof schema>;

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  });
  const auth = useAuthStore();
  const nav = useNavigate();

  async function onSubmit(d: Form) {
    try {
      const { data } = await api.post('/auth/login', d);
      auth.setTokens(data.data.accessToken, data.data.refreshToken);
      const me = await api.get('/auth/me');
      auth.setUser(me.data.data);
      toast.success(`Bem-vindo(a), ${me.data.data.name}!`);
      const role = me.data.data.role;
      if (role === 'ADMIN' || role === 'MANAGER') nav('/admin');
      else if (role === 'KITCHEN') nav('/cozinha');
      else if (role === 'DELIVERY') nav('/entregas');
      else nav('/');
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? 'Erro ao entrar');
    }
  }

  return (
    <Container maxWidth="xs" sx={{ py: 6 }}>
      <Typography variant="h4" sx={{ mb: 3, textAlign: 'center' }}>Entrar</Typography>
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack gap={2}>
              <TextField label="E-mail" {...register('email')}
                error={!!errors.email} helperText={errors.email?.message} />
              <TextField label="Senha" type="password" {...register('password')}
                error={!!errors.password} helperText={errors.password?.message} />
              <Button size="large" type="submit" variant="contained" disabled={isSubmitting}>
                Entrar
              </Button>
              <Button component={Link} to="/cadastro">Criar conta</Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
