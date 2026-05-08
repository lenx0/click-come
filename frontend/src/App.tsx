import { Routes, Route, Navigate } from 'react-router-dom';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

import HomePage from '@/pages/customer/HomePage';
import MenuPage from '@/pages/customer/MenuPage';
import ProductPage from '@/pages/customer/ProductPage';
import CartPage from '@/pages/customer/CartPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import OrderTrackPage from '@/pages/customer/OrderTrackPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import MyOrdersPage from '@/pages/customer/MyOrdersPage';

import DashboardPage from '@/pages/admin/DashboardPage';
import AdminProductsPage from '@/pages/admin/ProductsPage';
import AdminOrdersPage from '@/pages/admin/OrdersPage';
import AdminUsersPage from '@/pages/admin/UsersPage';
import AdminCouponsPage from '@/pages/admin/CouponsPage';
import KitchenPage from '@/pages/kitchen/KitchenPage';
import DeliveryPage from '@/pages/delivery/DeliveryPage';

export default function App() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="cardapio" element={<MenuPage />} />
        <Route path="produto/:slug" element={<ProductPage />} />
        <Route path="carrinho" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="pedido/:id" element={<OrderTrackPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="cadastro" element={<RegisterPage />} />
        <Route element={<ProtectedRoute roles={['CUSTOMER','ADMIN','MANAGER']} />}>
          <Route path="meus-pedidos" element={<MyOrdersPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN','MANAGER']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="produtos" element={<AdminProductsPage />} />
          <Route path="pedidos" element={<AdminOrdersPage />} />
          <Route path="cupons" element={<AdminCouponsPage />} />
          <Route path="usuarios" element={<AdminUsersPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['KITCHEN','ADMIN','MANAGER']} />}>
        <Route path="/cozinha" element={<KitchenPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={['DELIVERY','ADMIN','MANAGER']} />}>
        <Route path="/entregas" element={<DeliveryPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
