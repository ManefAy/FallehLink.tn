export const USER_ROLES = {
  CLIENT: 'CLIENT',
  AGRICULTEUR: 'AGRICULTEUR',
  ADMINISTRATEUR: 'ADMINISTRATEUR',
};

export const ROLE_LABELS = {
  CLIENT: 'Client',
  AGRICULTEUR: 'Agriculteur',
  ADMINISTRATEUR: 'Administrateur',
};

export const GOUVERNORATS_TUNISIE = [
  'Ariana',
  'Béja',
  'Ben Arous',
  'Bizerte',
  'Gabès',
  'Gafsa',
  'Jendouba',
  'Kairouan',
  'Kasserine',
  'Kébili',
  'Le Kef',
  'Mahdia',
  'La Manouba',
  'Médenine',
  'Monastir',
  'Nabeul',
  'Sfax',
  'Sidi Bouzid',
  'Siliana',
  'Sousse',
  'Tataouine',
  'Tozeur',
  'Tunis',
  'Zaghouan',
];

export const VERIFICATION_BADGES = {
  EN_ATTENTE: {
    label: 'En attente de vérification',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  VERIFIE: {
    label: 'Producteur vérifié',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  REFUSE: {
    label: 'Vérification refusée',
    className: 'bg-rose-100 text-rose-800 border-rose-200',
  },
};

export const COMMANDE_STATUTS = {
  EN_ATTENTE: { label: 'En attente', className: 'bg-amber-100 text-amber-800' },
  CONFIRMEE: { label: 'Confirmée', className: 'bg-sky-100 text-sky-800' },
  EN_PREPARATION: { label: 'En préparation', className: 'bg-indigo-100 text-indigo-800' },
  PRETE: { label: 'Prête', className: 'bg-teal-100 text-teal-800' },
  EN_LIVRAISON: { label: 'En livraison', className: 'bg-purple-100 text-purple-800' },
  LIVREE: { label: 'Livrée', className: 'bg-emerald-100 text-emerald-800' },
  ANNULEE: { label: 'Annulée', className: 'bg-rose-100 text-rose-800' },
};

export function formatTnd(value) {
  const num = Number(value || 0);
  return `${num.toLocaleString('fr-TN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TND`;
}
