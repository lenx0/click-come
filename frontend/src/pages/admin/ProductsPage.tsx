import {
  Box, Button, Card, CardContent, Dialog, DialogTitle, DialogContent,
  DialogActions, Stack, TextField, Typography, IconButton, MenuItem,
  Switch, FormControlLabel,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { formatBRL } from '@/lib/format';

interface Product { id: string; name: string; slug: string; price: number; categoryId: string; available: boolean; featured: boolean; }

export default function ProductsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get('/products')).data.data,
  });
  const { data: categories = [] } = useQuery({
    queryKey: ['categories-all'],
    queryFn: async () => (await api.get('/categories/all')).data.data,
  });

  const { register, handleSubmit, reset } = useForm<any>();

  const save = useMutation({
    mutationFn: async (data: any) => editing
      ? (await api.patch(`/products/${editing.id}`, data)).data
      : (await api.post('/products', data)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Salvo'); close();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Erro'),
  });
  const del = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/products/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Removido');
    },
  });

  function openCreate() { setEditing(null); reset({}); setOpen(true); }
  function openEdit(p: any) {
    setEditing(p);
    reset({
      name: p.name, slug: p.slug, description: p.description, ingredients: p.ingredients,
      price: Number(p.price), promoPrice: p.promoPrice ? Number(p.promoPrice) : undefined,
      image: p.image, categoryId: p.categoryId,
      featured: p.featured, available: p.available,
    });
    setOpen(true);
  }
  function close() { setOpen(false); setEditing(null); }

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nome', flex: 1 },
    { field: 'price', headerName: 'Preço', width: 110, valueFormatter: ({ value }) => formatBRL(value) },
    { field: 'available', headerName: 'Ativo', width: 90, type: 'boolean' },
    { field: 'featured', headerName: 'Destaque', width: 110, type: 'boolean' },
    {
      field: 'actions', headerName: '', width: 110, sortable: false,
      renderCell: (p) => (
        <>
          <IconButton size="small" onClick={() => openEdit(p.row)}><EditIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => del.mutate(p.row.id)}><DeleteIcon fontSize="small" /></IconButton>
        </>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Produtos</Typography>
        <Button variant="contained" onClick={openCreate}>Novo produto</Button>
      </Stack>
      <Card>
        <CardContent>
          <Box sx={{ height: 600 }}>
            <DataGrid rows={products} columns={columns} disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 25 } } }} />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={close} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Editar produto' : 'Novo produto'}</DialogTitle>
        <form onSubmit={handleSubmit((d) => save.mutate({
          ...d,
          price: Number(d.price),
          promoPrice: d.promoPrice ? Number(d.promoPrice) : undefined,
        }))}>
          <DialogContent>
            <Stack gap={2} sx={{ pt: 1 }}>
              <TextField label="Nome" {...register('name')} required />
              <TextField label="Slug" {...register('slug')} required />
              <TextField label="Descrição" {...register('description')} multiline rows={2} />
              <TextField label="Ingredientes" {...register('ingredients')} />
              <Stack direction="row" gap={2}>
                <TextField label="Preço" type="number" inputProps={{ step: '0.01' }} {...register('price')} sx={{ flex: 1 }} required />
                <TextField label="Preço promo" type="number" inputProps={{ step: '0.01' }} {...register('promoPrice')} sx={{ flex: 1 }} />
              </Stack>
              <TextField select label="Categoria" {...register('categoryId')} defaultValue={editing?.categoryId ?? ''} required>
                {categories.map((c: any) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
              <TextField label="Imagem (URL)" {...register('image')} />
              <FormControlLabel control={<Switch defaultChecked={editing?.featured} {...register('featured')} />} label="Destaque" />
              <FormControlLabel control={<Switch defaultChecked={editing?.available ?? true} {...register('available')} />} label="Disponível" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={close}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={save.isPending}>Salvar</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
