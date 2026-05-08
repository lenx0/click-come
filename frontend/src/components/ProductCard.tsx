import { Card, CardActionArea, CardContent, CardMedia, Chip, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { formatBRL } from '@/lib/format';

export function ProductCard({ product }: { product: any }) {
  const promo = product.promoPrice && Number(product.promoPrice) > 0;
  return (
    <Card sx={{ height: '100%', '&:hover': { transform: 'translateY(-4px)' } }}>
      <CardActionArea component={Link} to={`/produto/${product.slug}`} sx={{ height: '100%' }}>
        <CardMedia
          sx={{
            height: 180,
            background: product.image
              ? `url(${product.image}) center/cover`
              : 'linear-gradient(135deg,#ffe0b2,#ffab91)',
            display: 'grid', placeItems: 'center', fontSize: 64,
          }}
        >
          {!product.image && '🍔'}
        </CardMedia>
        <CardContent>
          <Stack direction="row" gap={1} sx={{ mb: 1 }}>
            {product.featured && <Chip size="small" color="primary" label="Destaque" />}
            {promo && <Chip size="small" color="error" label="Promo" />}
          </Stack>
          <Typography variant="h6" sx={{ mb: .5 }}>{product.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{
            mb: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {product.description}
          </Typography>
          <Stack direction="row" alignItems="baseline" gap={1}>
            {promo && (
              <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                {formatBRL(product.price)}
              </Typography>
            )}
            <Typography variant="h6" color="primary" fontWeight={800}>
              {formatBRL(promo ? product.promoPrice : product.price)}
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
