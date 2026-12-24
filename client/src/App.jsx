import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function PlaceholderPage({ title }) {
  return (
    <div className="card">
      <h2 className="page-title">{title}</h2>
      <p className="page-subtitle">Workspace module ready.</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<PlaceholderPage title="Dashboard" />} />
        <Route path="/applications" element={<PlaceholderPage title="Applications" />} />
        <Route path="/interviews" element={<PlaceholderPage title="Interviews" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
