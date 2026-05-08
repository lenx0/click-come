import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartAdditional { additionalId: string; name: string; price: number; quantity: number; }
export interface CartItem {
  id: string;            // local key
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  notes?: string;
  image?: string | null;
  additionals: CartAdditional[];
}

interface CartState {
  items: CartItem[];
  couponCode?: string;
  discount: number;
  add: (item: CartItem) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  setCoupon: (code?: string, discount?: number) => void;
  subtotal: () => number;
}

const itemTotal = (i: CartItem) =>
  (i.unitPrice + i.additionals.reduce((s, a) => s + a.price * a.quantity, 0)) * i.quantity;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      discount: 0,
      add: (item) => set((s) => ({ items: [...s.items, item] })),
      remove: (id) => set((s) => ({ items: s.items.filter(i => i.id !== id) })),
      setQty: (id, qty) => set((s) => ({
        items: s.items.map(i => i.id === id ? { ...i, quantity: Math.max(1, qty) } : i),
      })),
      clear: () => set({ items: [], couponCode: undefined, discount: 0 }),
      setCoupon: (code, discount = 0) => set({ couponCode: code, discount }),
      subtotal: () => get().items.reduce((s, i) => s + itemTotal(i), 0),
    }),
    { name: 'clickcome:cart' },
  ),
);

export const cartItemTotal = itemTotal;
