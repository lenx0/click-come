export const formatBRL = (v: number | string) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const orderStatusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  RECEIVED: 'Recebido',
  IN_PREPARATION: 'Em preparo',
  READY: 'Pronto',
  OUT_FOR_DELIVERY: 'Saiu para entrega',
  DELIVERED: 'Entregue',
  FINISHED: 'Finalizado',
  CANCELED: 'Cancelado',
};
