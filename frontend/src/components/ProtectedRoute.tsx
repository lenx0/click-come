import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, Role } from '@/store/auth';

export function ProtectedRoute({ roles }: { roles: Role[] }) {
  const { user, accessToken } = useAuthStore();
  if (!accessToken || !user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
