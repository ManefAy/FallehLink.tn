import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { CataloguePage } from './pages/CataloguePage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AgriculteursPage } from './pages/AgriculteursPage';
import { AgriculteurDetailPage } from './pages/AgriculteurDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { MotDePasseOubliePage, ReinitialiserMotDePassePage } from './pages/MotDePassePages';
import { USER_ROLES } from './lib/constants';

const ClientPanierPage = lazy(() =>
  import('./pages/client/ClientPanierPage').then((m) => ({ default: m.ClientPanierPage }))
);
const ClientCommandesPage = lazy(() =>
  import('./pages/client/ClientCommandesPage').then((m) => ({ default: m.ClientCommandesPage }))
);
const ClientAssistantPage = lazy(() =>
  import('./pages/client/ClientAssistantPage').then((m) => ({ default: m.ClientAssistantPage }))
);
const AgriculteurDashboardPage = lazy(() =>
  import('./pages/agriculteur/AgriculteurDashboardPage').then((m) => ({
    default: m.AgriculteurDashboardPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-sm font-semibold text-emerald-900">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        Chargement de votre espace...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<MainLayout />}>
                  {/* Public Marketplace & Auth */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/catalogue" element={<CataloguePage />} />
                  <Route path="/articles/:id" element={<ArticleDetailPage />} />
                  <Route path="/agriculteurs" element={<AgriculteursPage />} />
                  <Route path="/agriculteurs/:id" element={<AgriculteurDetailPage />} />
                  <Route path="/connexion" element={<LoginPage />} />
                  <Route path="/inscription" element={<RegisterPage />} />
                  <Route path="/mot-de-passe-oublie" element={<MotDePasseOubliePage />} />
                  <Route path="/reinitialiser-mot-de-passe" element={<ReinitialiserMotDePassePage />} />

                  {/* Client Space */}
                  <Route
                    path="/client/panier"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.CLIENT]}>
                        <ClientPanierPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/client/commandes"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.CLIENT]}>
                        <ClientCommandesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/client/assistant"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.CLIENT]}>
                        <ClientAssistantPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Agriculteur Space */}
                  <Route
                    path="/agriculteur/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.AGRICULTEUR]}>
                        <AgriculteurDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Space */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={[USER_ROLES.ADMINISTRATEUR]}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
