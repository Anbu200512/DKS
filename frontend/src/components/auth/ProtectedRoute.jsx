import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from '../../store/slices/authSlice';

export default function ProtectedRoute({ children, roles }) {
  const dispatch = useDispatch();
  const { user, status } = useSelector((s) => s.auth);
  const location = useLocation();
  useEffect(() => { if (status === 'idle') dispatch(fetchMe()); }, [status, dispatch]);
  if (status === 'idle' || status === 'loading') return <div className="section-space"><div className="container-premium text-muted">Loading...</div></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles?.length && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
