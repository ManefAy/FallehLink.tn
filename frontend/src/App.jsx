import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { USER_ROLES } from './lib/constants';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public */}
              <Route path="/" element={<HomePage />} />
              <Route
                path="/catalogue"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Catalogue des produits & paniers"
                    description="Filtrage par gouvernorat, catégorie, type d'article et recherche en temps réel."
                  />
                }
              />
              <Route
                path="/articles/:id"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Fiche article"
                    description="Détails du produit ou panier saisonnier, composition et ajout au panier."
                  />
                }
              />
              <Route
                path="/agriculteurs"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Producteurs vérifiés"
                    description="Découvrez les exploitations agricoles vérifiées à travers toute la Tunisie."
                  />
                }
              />
              <Route
                path="/agriculteurs/:id"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Profil de l'exploitation"
                    description="Présentation du producteur vérifié et de ses articles disponibles."
                  />
                }
              />
              <Route
                path="/connexion"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Connexion"
                    description="Accédez à votre espace Client, Agriculteur ou Administrateur."
                  />
                }
              />
              <Route
                path="/inscription"
                element={
                  <PlaceholderPage
                    badge="Étape 2"
                    title="Créer un compte"
                    description="Inscrivez-vous en tant que Client ou Agriculteur partenaire."
                  />
                }
              />

              {/* Client Space */}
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

              {/* Agriculteur Space */}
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

              {/* Admin Space */}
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
