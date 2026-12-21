const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'fellahlink_api_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.errors = data?.errors || null;
  }
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : '';
}

export async function apiRequest(path, { method = 'GET', body, params, headers = {}, isFormData = false } = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}${buildQuery(params)}`;
  const token = getStoredToken();

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (body !== undefined) {
    if (isFormData || body instanceof FormData) {
      payload = body;
    } else {
      requestHeaders['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: payload,
    });
  } catch {
    throw new ApiError(
      'Impossible de joindre le serveur FellahLink. Vérifiez que le backend Laravel est démarré.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401) {
      setStoredToken(null);
    }
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    const message =
      firstValidationError ||
      data?.message ||
      `Erreur serveur (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  // Health
  health: () => apiRequest('/health'),

  // Auth
  auth: {
    register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
    motDePasseOublie: (email) =>
      apiRequest('/auth/mot-de-passe/oublie', { method: 'POST', body: { email } }),
    reinitialiserMotDePasse: (payload) =>
      apiRequest('/auth/mot-de-passe/reinitialiser', { method: 'POST', body: payload }),
    updateProfile: (payload) => apiRequest('/auth/profile', { method: 'PUT', body: payload }),
  },

  // Public catalogue
  catalogue: {
    categories: () => apiRequest('/categories'),
    zonesLivraison: () => apiRequest('/zones-livraison'),
    articles: (params) => apiRequest('/articles', { params }),
    article: (id) => apiRequest(`/articles/${id}`),
    agriculteurs: (params) => apiRequest('/agriculteurs', { params }),
    agriculteur: (id) => apiRequest(`/agriculteurs/${id}`),
  },

  // Shared orders
  commandes: {
    list: (params) => apiRequest('/commandes', { params }),
    show: (id) => apiRequest(`/commandes/${id}`),
    create: (payload) => apiRequest('/commandes', { method: 'POST', body: payload }),
    annuler: (id) => apiRequest(`/commandes/${id}/annuler`, { method: 'POST' }),
    simulerPaiement: (id, payload = {}) =>
      apiRequest(`/commandes/${id}/paiement/simuler`, { method: 'POST', body: payload }),
  },

  // Client cart & AI chatbot
  panier: {
    show: () => apiRequest('/panier'),
    ajouterArticle: (payload) => apiRequest('/panier/articles', { method: 'POST', body: payload }),
    mettreAJourQuantite: (ligneId, quantite) =>
      apiRequest(`/panier/articles/${ligneId}`, { method: 'PATCH', body: { quantite } }),
    retirerArticle: (ligneId) =>
      apiRequest(`/panier/articles/${ligneId}`, { method: 'DELETE' }),
    vider: () => apiRequest('/panier', { method: 'DELETE' }),
  },

  clientAi: {
    historique: () => apiRequest('/ai/chatbot'),
    interroger: (question) => apiRequest('/ai/chatbot', { method: 'POST', body: { question } }),
  },

  // Agriculteur space
  agriculteur: {
    profil: () => apiRequest('/agriculteur/profil'),
    updateProfil: (payload) => apiRequest('/agriculteur/profil', { method: 'PUT', body: payload }),
    documents: () => apiRequest('/agriculteur/documents'),
    uploadDocument: (formData) =>
      apiRequest('/agriculteur/documents', { method: 'POST', body: formData, isFormData: true }),
    recoltes: () => apiRequest('/agriculteur/recoltes'),
    createRecolte: (payload) => apiRequest('/agriculteur/recoltes', { method: 'POST', body: payload }),
    updateRecolte: (id, payload) => apiRequest(`/agriculteur/recoltes/${id}`, { method: 'PUT', body: payload }),
    deleteRecolte: (id) => apiRequest(`/agriculteur/recoltes/${id}`, { method: 'DELETE' }),
    declarerInvendu: (id, payload) =>
      apiRequest(`/agriculteur/recoltes/${id}/invendu`, { method: 'POST', body: payload }),
    articles: () => apiRequest('/agriculteur/articles'),
    createArticle: (payload) =>
      apiRequest('/agriculteur/articles', {
        method: 'POST',
        body: payload,
        isFormData: payload instanceof FormData,
      }),
    updateArticle: (id, payload) =>
      apiRequest(`/agriculteur/articles/${id}`, { method: 'PUT', body: payload }),
    deleteArticle: (id) => apiRequest(`/agriculteur/articles/${id}`, { method: 'DELETE' }),
    commandes: () => apiRequest('/agriculteur/commandes'),
    updateStatutCommande: (id, statut) =>
      apiRequest(`/agriculteur/commandes/${id}/statut`, { method: 'PATCH', body: { statut } }),
    dashboard: () => apiRequest('/agriculteur/dashboard'),
    diagnostics: () => apiRequest('/agriculteur/ai/diagnostic-plante'),
    previsions: (params) => apiRequest('/agriculteur/ai/previsions', { params }),
    demanderDiagnostic: (formData) =>
      apiRequest('/agriculteur/ai/diagnostic-plante', {
        method: 'POST',
        body: formData,
        isFormData: true,
      }),
  },

  // Admin space
  admin: {
    dashboard: () => apiRequest('/admin/dashboard'),
    utilisateurs: (params) => apiRequest('/admin/utilisateurs', { params }),
    suspendreUtilisateur: (id, payload) =>
      apiRequest(`/admin/utilisateurs/${id}/suspension`, { method: 'PATCH', body: payload }),
    verifications: (params) => apiRequest('/admin/verifications', { params }),
    decideVerification: (documentId, payload) =>
      apiRequest(`/admin/verifications/${documentId}`, { method: 'PATCH', body: payload }),
    verificationFileUrl: (documentId) => `${API_BASE}/admin/verifications/${documentId}/fichier`,
    toggleArticle: (articleId, payload = {}) =>
      apiRequest(`/admin/articles/${articleId}/moderation`, { method: 'PATCH', body: payload }),
    createCategory: (payload) => apiRequest('/admin/categories', { method: 'POST', body: payload }),
    updateCategory: (id, payload) => apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: payload }),
    deleteCategory: (id) => apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),
    zones: () => apiRequest('/admin/zones-livraison'),
    createZone: (payload) => apiRequest('/admin/zones-livraison', { method: 'POST', body: payload }),
    updateZone: (id, payload) => apiRequest(`/admin/zones-livraison/${id}`, { method: 'PUT', body: payload }),
    deleteZone: (id) => apiRequest(`/admin/zones-livraison/${id}`, { method: 'DELETE' }),
  },
};
