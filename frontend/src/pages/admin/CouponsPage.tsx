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

export default function CouponsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: coupons = [] } = useQuery({
    queryKey: ['coupons'],
    queryFn: async () => (await api.get('/coupons')).data.data,
  });
  const { register, handleSubmit, reset } = useForm<any>();
  const create = useMutation({
    mutationFn: async (d: any) => (await api.post('/coupons', {
      ...d, value: Number(d.value),
      minOrder: d.minOrder ? Number(d.minOrder) : undefined,
      maxUses: d.maxUses ? Number(d.maxUses) : undefined,
    })).data,
    onSuccess: () => { toast.success('Criado'); setOpen(false); reset(); qc.invalidateQueries({ queryKey: ['coupons'] }); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erro'),
  });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Cupons</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>Novo cupom</Button>
      </Stack>
      <Card>
        <CardContent>
          <Box sx={{ height: 600 }}>
            <DataGrid rows={coupons} columns={[
              { field: 'code', headerName: 'Código', width: 150 },
              { field: 'type', headerName: 'Tipo', width: 110 },
              { field: 'value', headerName: 'Valor', width: 110 },
              { field: 'usedCount', headerName: 'Usos', width: 100 },
              { field: 'active', headerName: 'Ativo', width: 90, type: 'boolean' },
            ]} />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Novo cupom</DialogTitle>
        <form onSubmit={handleSubmit((d) => create.mutate(d))}>
          <DialogContent>
            <Stack gap={2} sx={{ pt: 1 }}>
              <TextField label="Código" {...register('code')} required />
              <TextField select label="Tipo" defaultValue="PERCENT" {...register('type')}>
                <MenuItem value="PERCENT">Percentual (%)</MenuItem>
                <MenuItem value="FIXED">Valor fixo (R$)</MenuItem>
              </TextField>
              <TextField label="Valor" type="number" inputProps={{ step: '0.01' }} {...register('value')} required />
              <TextField label="Pedido mínimo (R$)" type="number" inputProps={{ step: '0.01' }} {...register('minOrder')} />
              <TextField label="Máx. usos" type="number" {...register('maxUses')} />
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
