export const APPRECIATIONS = [
  { valeur: 4, label: 'Excellent', color: '#52c41a' },
  { valeur: 3, label: 'Bon', color: '#1677ff' },
  { valeur: 2, label: 'Moyen', color: '#faad14' },
  { valeur: 1, label: 'Insuffisant', color: '#ff4d4f' },
];

export const appreciationLabel = (valeur) =>
  APPRECIATIONS.find((a) => a.valeur === valeur)?.label || '-';

export const STATUT_CAMPAGNE = {
  BROUILLON: { label: 'Brouillon', color: 'default' },
  ACTIVE: { label: 'Active', color: 'green' },
  CLOTUREE: { label: 'Cloturee', color: 'blue' },
  ARCHIVEE: { label: 'Archivee', color: 'gray' },
};

export const CATEGORIES_CRITERE = ['Pedagogie', 'Communication', 'Comportement', 'Organisation'];

// Couleur d'une moyenne /4
export const moyenneColor = (m) => {
  if (m >= 3.5) return '#52c41a';
  if (m >= 2.5) return '#1677ff';
  if (m >= 1.5) return '#faad14';
  return '#ff4d4f';
};

// Categories de decision (SIAD) : couleur + libelle
export const DECISIONS = {
  EXCELLENCE: { label: 'Excellence', color: '#52c41a', tag: 'green' },
  MAINTIEN: { label: 'Maintien', color: '#1677ff', tag: 'blue' },
  SURVEILLANCE: { label: 'Surveillance', color: '#faad14', tag: 'gold' },
  ACCOMPAGNEMENT: { label: 'Accompagnement', color: '#ef8218', tag: 'orange' },
  ALERTE: { label: 'Alerte', color: '#ff4d4f', tag: 'red' },
};

// Couleur d'un score de risque 0-100
export const risqueColor = (r) => {
  if (r >= 70) return '#ff4d4f';
  if (r >= 45) return '#ef8218';
  if (r >= 25) return '#faad14';
  return '#52c41a';
};
