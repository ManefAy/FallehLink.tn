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
import { PlaceholderPage } from './pages/PlaceholderPage';
import { USER_ROLES } from './lib/constants';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public Marketplace & Auth (Step 2) */}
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
                    <PlaceholderPage
                      badge="Étape 3"
                      title="Mon panier"
                      description="Gestion des quantités, règle d'un seul agriculteur, livraison par zone et paiement simulé."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/commandes"
                element={
                  <ProtectedRoute allowedRoles={[USER_ROLES.CLIENT]}>
                    <PlaceholderPage
                      badge="Étape 3"
                      title="Mes commandes"
                      description="Suivi des statuts, paiements simulés et historique complet."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/assistant"
                element={
                  <ProtectedRoute allowedRoles={[USER_ROLES.CLIENT]}>
                    <PlaceholderPage
                      badge="Étape 3"
                      title="Assistant d'achat IA"
                      description="Posez vos questions sur les produits disponibles, meilleurs vendeurs et paniers saisonniers."
                    />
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
