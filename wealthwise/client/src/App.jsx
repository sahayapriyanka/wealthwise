import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics    from './pages/Analytics';
import Budget       from './pages/Budget';

const Guard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ color:'#4d6a9a', padding:'3rem', textAlign:'center' }}>Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login"        element={<Login />} />
      <Route path="/"             element={<Guard><Dashboard /></Guard>} />
      <Route path="/transactions" element={<Guard><Transactions /></Guard>} />
      <Route path="/analytics"    element={<Guard><Analytics /></Guard>} />
      <Route path="/budget"       element={<Guard><Budget /></Guard>} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  );
}
