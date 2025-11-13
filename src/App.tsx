import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Chamados } from './pages/Chamados';
import { Faturas } from './pages/Faturas';
import { Catalogo } from './pages/Catalogo';
import { Vendas } from './pages/Vendas';
import { Integracoes } from './pages/Integracoes';
import { IntegracaoMercadoLivre } from './pages/IntegracaoMercadoLivre';
import { IntegracaoMercadoLivreDeposito } from './pages/IntegracaoMercadoLivreDeposito';
import { IntegracaoMercadoLivreFinalizar } from './pages/IntegracaoMercadoLivreFinalizar';
import { Reembolso } from './pages/Reembolso';
import { Videos } from './pages/Videos';
import { Perfil } from './pages/Perfil';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return !user ? <>{children}</> : <Navigate to="/dashboard" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/chamados"
        element={
          <PrivateRoute>
            <Layout>
              <Chamados />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/faturas"
        element={
          <PrivateRoute>
            <Layout>
              <Faturas />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/catalogo"
        element={
          <PrivateRoute>
            <Layout>
              <Catalogo />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/vendas"
        element={
          <PrivateRoute>
            <Layout>
              <Vendas />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/integracoes"
        element={
          <PrivateRoute>
            <Layout>
              <Integracoes />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/integracoes/mercado-livre"
        element={
          <PrivateRoute>
            <Layout>
              <IntegracaoMercadoLivre />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/integracoes/mercado-livre/deposito"
        element={
          <PrivateRoute>
            <Layout>
              <IntegracaoMercadoLivreDeposito />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/integracoes/mercado-livre/finalizar"
        element={
          <PrivateRoute>
            <Layout>
              <IntegracaoMercadoLivreFinalizar />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/reembolso"
        element={
          <PrivateRoute>
            <Layout>
              <Reembolso />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/videos"
        element={
          <PrivateRoute>
            <Layout>
              <Videos />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <PrivateRoute>
            <Layout>
              <Perfil />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
