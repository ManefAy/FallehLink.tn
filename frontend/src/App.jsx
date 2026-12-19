import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { CataloguePage } from './pages/CataloguePage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AgriculteursPage } from './pages/AgriculteursPage';
import { AgriculteurDetailPage } from './pages/AgriculteurDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ClientPanierPage } from './pages/client/ClientPanierPage';
import { ClientCommandesPage } from './pages/client/ClientCommandesPage';
import { ClientAssistantPage } from './pages/client/ClientAssistantPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { USER_ROLES } from './lib/constants';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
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

              {/* Client Space (Step 3) */}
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

              {/* Agriculteur Space (Step 4) */}
              <Route
                path="/agriculteur/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[USER_ROLES.AGRICULTEUR]}>
                    <PlaceholderPage
                      badge="Étape 4"
                      title="Espace Agriculteur"
                      description="Vérification, récoltes, stock & invendus, articles, commandes, commissions et diagnostic foliaire IA."
                    />
                  </ProtectedRoute>
                }
              />

              {/* Admin Space (Step 5) */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[USER_ROLES.ADMINISTRATEUR]}>
                    <PlaceholderPage
                      badge="Étape 5"
                      title="Administration FellahLink"
                      description="Vérification des agriculteurs, modération des annonces, catégories, zones de livraison et statistiques globales."
                    />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
