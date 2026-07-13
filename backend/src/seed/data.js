/**
 * Donnees de demonstration.
 */
export const enseignantsData = [
  { nom: 'Kouassi', prenoms: 'Jean-Marc', email: 'jm.kouassi@epcci.ci', telephone: '0707010101', specialite: 'Developpement Web' },
  { nom: 'Traore', prenoms: 'Aminata', email: 'a.traore@epcci.ci', telephone: '0707020202', specialite: 'Bases de donnees' },
  { nom: 'Yao', prenoms: 'Serge', email: 's.yao@epcci.ci', telephone: '0707030303', specialite: 'Reseaux' },
  { nom: 'Diabate', prenoms: 'Fatou', email: 'f.diabate@epcci.ci', telephone: '0707040404', specialite: 'Gestion de projet' },
  { nom: 'N Guessan', prenoms: 'Paul', email: 'p.nguessan@epcci.ci', telephone: '0707050505', specialite: 'Comptabilite' },
  { nom: 'Bamba', prenoms: 'Ismael', email: 'i.bamba@epcci.ci', telephone: '0707060606', specialite: 'Marketing digital' },
];

export const matieresData = [
  { code: 'DEV101', libelle: 'Developpement Web (Node.js & React)', volumeHoraire: 60 },
  { code: 'BDD201', libelle: 'Bases de donnees NoSQL', volumeHoraire: 40 },
  { code: 'RES301', libelle: 'Administration reseaux', volumeHoraire: 45 },
  { code: 'GP401', libelle: 'Gestion de projet Agile', volumeHoraire: 30 },
  { code: 'CPT501', libelle: 'Comptabilite generale', volumeHoraire: 50 },
];

export const classesData = [
  { filiere: 'Genie Logiciel', niveau: 'Master 2', effectif: 25 },
  { filiere: 'Reseaux & Securite', niveau: 'Licence 3', effectif: 30 },
  { filiere: 'Management', niveau: 'Master 1', effectif: 40 },
];

/** Les 14 criteres reels de la fiche d'evaluation EPCCI. */
export const criteresData = [
  // Pedagogie
  { libelle: "L'enseignant précise les objectifs du cours.", categorie: 'Pedagogie', ordre: 1 },
  { libelle: "L'enseignant intègre l'histoire et pratique parfois des exemples pour expliquer son cours.", categorie: 'Pedagogie', ordre: 2 },
  { libelle: "L'enseignant met à la disposition des étudiants un support de cours.", categorie: 'Pedagogie', ordre: 3 },
  { libelle: "L'enseignant recommande aux étudiants la bibliographie en ligne.", categorie: 'Pedagogie', ordre: 4 },
  // Communication
  { libelle: "L'enseignant s'exprime de façon claire et précise afin de permettre une bonne compréhension du cours.", categorie: 'Communication', ordre: 5 },
  { libelle: "L'enseignant encourage la participation des étudiants.", categorie: 'Communication', ordre: 6 },
  // Comportement
  { libelle: "L'enseignant est disponible pour un appui pédagogique aux étudiants en dehors du cours.", categorie: 'Comportement', ordre: 7 },
  { libelle: "L'enseignant est courtois.", categorie: 'Comportement', ordre: 8 },
  { libelle: "L'enseignant est réceptif et ouvert.", categorie: 'Comportement', ordre: 9 },
  { libelle: "L'enseignant n'utilise pas le téléphone en classe.", categorie: 'Comportement', ordre: 10 },
  // Organisation
  { libelle: "L'enseignant a une bonne gestion de la discipline au sein du groupe.", categorie: 'Organisation', ordre: 11 },
  { libelle: "L'enseignant fait la correction des devoirs en classe.", categorie: 'Organisation', ordre: 12 },
  { libelle: "L'enseignant est ponctuel et régulier aux cours.", categorie: 'Organisation', ordre: 13 },
  { libelle: "L'enseignant ne fait pas signer les fiches de notes vierges.", categorie: 'Organisation', ordre: 14 },
];

/**
 * Plusieurs annees academiques pour disposer d'un historique.
 * Une seule est marquee `active` (l'annee en cours).
 */
export const anneesData = [
  {
    libelle: '2024-2025',
    dateDebut: new Date('2024-10-01'),
    dateFin: new Date('2025-07-31'),
    active: false,
  },
  {
    libelle: '2025-2026',
    dateDebut: new Date('2025-10-01'),
    dateFin: new Date('2026-07-31'),
    active: true,
  },
];
