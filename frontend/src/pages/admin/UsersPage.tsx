import {
  Box, Button, Card, CardContent, Dialog, DialogTitle, DialogContent,
  DialogActions, Stack, TextField, Typography, MenuItem,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

export default function UsersPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/users')).data.data,
  });
  const { register, handleSubmit, reset } = useForm<any>();
  const create = useMutation({
    mutationFn: async (d: any) => (await api.post('/users', d)).data,
    onSuccess: () => { toast.success('Criado'); setOpen(false); reset(); qc.invalidateQueries({ queryKey: ['users'] }); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erro'),
  });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Usuários</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>Novo usuário</Button>
      </Stack>
      <Card>
        <CardContent>
          <Box sx={{ height: 600 }}>
            <DataGrid rows={users} columns={[
              { field: 'name', headerName: 'Nome', flex: 1 },
              { field: 'email', headerName: 'E-mail', flex: 1 },
              { field: 'role', headerName: 'Perfil', width: 130 },
              { field: 'active', headerName: 'Ativo', width: 90, type: 'boolean' },
            ]} />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Novo usuário</DialogTitle>
        <form onSubmit={handleSubmit((d) => create.mutate(d))}>
          <DialogContent>
            <Stack gap={2} sx={{ pt: 1 }}>
              <TextField label="Nome" {...register('name')} required />
              <TextField label="E-mail" type="email" {...register('email')} required />
              <TextField label="Telefone" {...register('phone')} />
              <TextField label="Senha" type="password" {...register('password')} required />
              <TextField select label="Perfil" defaultValue="ATTENDANT" {...register('role')}>
                {['ADMIN','MANAGER','KITCHEN','DELIVERY','ATTENDANT','CUSTOMER'].map(r =>
                  <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={create.isPending}>Salvar</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
