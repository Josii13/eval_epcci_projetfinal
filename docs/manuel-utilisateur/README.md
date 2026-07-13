# Manuel utilisateur — Plateforme d'évaluation EPCCI

Ce manuel présente l'utilisation de la plateforme pour chaque type d'utilisateur.

> **Note pour l'auteur du projet :** insérez vos captures d'écran aux emplacements indiqués
> `📸 [Capture : ...]`. Placez les images dans `docs/manuel-utilisateur/images/` et
> remplacez le texte par `![légende](images/nom-du-fichier.png)`.

---

## Sommaire

1. [Connexion](#1-connexion)
2. [Tableau de bord](#2-tableau-de-bord)
3. [Gestion des enseignants](#3-gestion-des-enseignants)
4. [Gestion des matières](#4-gestion-des-matières)
5. [Gestion des classes](#5-gestion-des-classes)
6. [Gestion des critères](#6-gestion-des-critères)
7. [Création et gestion d'une campagne](#7-création-et-gestion-dune-campagne)
8. [Participation à une évaluation (étudiant)](#8-participation-à-une-évaluation-étudiant)
9. [Consultation des résultats et statistiques](#9-consultation-des-résultats-et-statistiques)

---

## 1. Connexion

Ouvrez l'application à l'adresse `http://localhost:5173`. Vous arrivez sur la page de connexion.

1. Saisissez votre **email** et votre **mot de passe**.
2. Cliquez sur **Se connecter**.

| Rôle | Identifiants de démonstration |
|------|-------------------------------|
| Administrateur | admin@epcci.ci / Admin@2026 |
| Responsable pédagogique | responsable@epcci.ci / Respo@2026 |

> L'administrateur a accès à toutes les fonctions. Le responsable pédagogique a un accès en lecture (tableau de bord, campagnes, résultats).

📸 [Capture : page de connexion]

---

## 2. Tableau de bord

Après connexion, le tableau de bord affiche :

- **4 indicateurs clés** : évaluations réalisées, enseignants évalués, matières évaluées, réponses enregistrées.
- Un **graphique** de la moyenne par enseignant.
- La **moyenne par matière**.
- Les classements **Top 5 mieux notés** et **Top 5 moins bien notés**.
- La **moyenne générale** de l'établissement.

📸 [Capture : tableau de bord complet]

---

## 3. Gestion des enseignants

*Menu latéral → Enseignants (Administrateur uniquement).*

- **Ajouter** : cliquez sur **Ajouter**, remplissez le formulaire (nom, prénoms, email, téléphone, spécialité), puis **Enregistrer**.
- **Modifier** : cliquez sur l'icône crayon d'une ligne.
- **Supprimer** : cliquez sur l'icône corbeille, puis confirmez.
- **Rechercher** : utilisez la barre de recherche (par nom, email, spécialité).

📸 [Capture : liste des enseignants]
📸 [Capture : formulaire d'ajout d'un enseignant]

---

## 4. Gestion des matières

*Menu latéral → Matières.*

Champs : **code** (ex. DEV101), **libellé**, **volume horaire**. Mêmes actions (ajout, modification, suppression, recherche).

📸 [Capture : liste des matières]

---

## 5. Gestion des classes

*Menu latéral → Classes.*

Champs : **filière**, **niveau**, **effectif**. L'effectif est utilisé pour calculer le **taux de participation** aux campagnes.

📸 [Capture : liste des classes]

---

## 6. Gestion des critères

*Menu latéral → Critères.*

Champs : **libellé** (ex. « L'enseignant maîtrise son sujet »), **catégorie** (Pédagogie, Communication, Comportement, Organisation), **poids** (importance dans la moyenne) et **ordre** d'affichage.

📸 [Capture : liste des critères]

---

## 7. Création et gestion d'une campagne

*Menu latéral → Campagnes (création réservée à l'Administrateur).*

### Créer une campagne
1. Cliquez sur **Nouvelle campagne**.
2. Sélectionnez l'**enseignant**, la **matière**, la **classe**, la **date d'évaluation** et les **critères** à évaluer.
3. **Enregistrer** : la campagne est créée en statut **Brouillon**.

📸 [Capture : formulaire de création d'une campagne]

### Activer une campagne
Cliquez sur l'icône **▶ (Activer)**. La campagne passe en **Active** et un **lien d'évaluation** + **QR code** sont générés.

- Copiez le lien via le bouton **Copier** ou affichez le **QR code** à scanner en salle.
- Partagez-le aux étudiants de la classe.

📸 [Capture : fenêtre du lien d'évaluation avec QR code]

### Suivre et clôturer
- La colonne **Participation** affiche le nombre de réponses reçues / attendues.
- Cliquez sur l'icône **■ (Clôturer)** pour fermer la campagne (plus aucune réponse acceptée).

📸 [Capture : liste des campagnes avec statuts et progression]

---

## 8. Participation à une évaluation (étudiant)

L'étudiant ouvre le **lien** reçu (ou scanne le QR code). **Aucun compte n'est nécessaire.**

1. Il consulte les informations (enseignant, matière, classe).
2. Pour chaque critère, il choisit une appréciation : **Excellent (4)**, **Bon (3)**, **Moyen (2)** ou **Insuffisant (1)**.
3. Il peut ajouter un **commentaire facultatif**.
4. Il clique sur **Valider mon évaluation**.

Un message de remerciement confirme l'enregistrement. L'évaluation est **anonyme** et un même appareil ne peut voter qu'une fois.

📸 [Capture : formulaire d'évaluation étudiant]
📸 [Capture : message de confirmation]

---

## 9. Consultation des résultats et statistiques

*Campagnes → icône graphique d'une campagne active ou clôturée.*

La page de résultats affiche :
- La **moyenne globale** et le **taux de participation**.
- Un graphique des **moyennes par critère**.
- La **répartition des appréciations** (camembert).
- Les **commentaires** laissés par les étudiants.

📸 [Capture : page de résultats d'une campagne]

Le **tableau de bord** (section 2) fournit une vue synthétique de tous les enseignants.
