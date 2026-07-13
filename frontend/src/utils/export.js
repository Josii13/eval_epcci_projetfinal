import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { appreciationLabel, DECISIONS } from './constants.js';

// Couleurs de marque EPCCI (RGB)
const BRAND_RGB = [138, 28, 48];
const GREEN_RGB = [63, 156, 53];
const ORANGE_RGB = [239, 130, 24];

/**
 * Exporte des lignes de donnees vers un fichier Excel (.xlsx).
 */
export const exportToExcel = (rows, sheetName, filename) => {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

const entete = (doc, titre, sousTitre) => {
  doc.setFillColor(...BRAND_RGB);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('EPCCI', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(titre, 14, 20);
  if (sousTitre) {
    doc.setFontSize(8);
    doc.text(sousTitre, 14, 25);
  }
  doc.setTextColor(0, 0, 0);
};

/**
 * Rapport PDF detaille des resultats d'une campagne.
 */
export const exportCampagnePDF = (res, dateStr) => {
  const { campagne, moyenneGlobale, nombreReponses, tauxParticipation, parCritere, repartition, commentaires } = res;
  const doc = new jsPDF();

  const enseignant = `${campagne.enseignant?.nom || ''} ${campagne.enseignant?.prenoms || ''}`.trim();
  entete(doc, "Rapport d'evaluation d'enseignant", `Genere le ${dateStr}`);

  // Informations generales
  autoTable(doc, {
    startY: 34,
    theme: 'plain',
    body: [
      ['Enseignant', enseignant],
      ['Matiere', campagne.matiere?.libelle || '-'],
      ['Classe', `${campagne.classe?.filiere || ''} ${campagne.classe?.niveau || ''}`],
      ['Moyenne globale', `${moyenneGlobale} / 4`],
      ['Reponses recues', `${nombreReponses}`],
      ['Taux de participation', `${tauxParticipation} %`],
    ],
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55 } },
  });

  // Moyennes par critere
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [['Critere', 'Moyenne / 4']],
    body: parCritere.map((c) => [c.libelle, `${c.moyenne}`]),
    headStyles: { fillColor: BRAND_RGB },
    styles: { fontSize: 9 },
  });

  // Repartition des appreciations
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [['Appreciation', 'Nombre de reponses']],
    body: repartition.map((r) => [`${appreciationLabel(r._id)} (${r._id})`, `${r.nombre}`]),
    headStyles: { fillColor: GREEN_RGB },
    styles: { fontSize: 9 },
  });

  // Commentaires
  if (commentaires?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Commentaires des etudiants']],
      body: commentaires.map((c) => [c.commentaire]),
      headStyles: { fillColor: ORANGE_RGB },
      styles: { fontSize: 9 },
    });
  }

  doc.save(`rapport-${campagne.matiere?.code || 'campagne'}-${enseignant.replace(/\s+/g, '_')}.pdf`);
};

/**
 * Bilan annuel de synthese (pour la direction) : indicateurs + classement + matieres.
 */
export const exportBilanAnnuelPDF = ({ annee, stats, classement, parMatiere, parEnseignant }, dateStr) => {
  const doc = new jsPDF();
  entete(doc, `Bilan annuel de l'evaluation${annee ? ` - ${annee}` : ''}`, `Genere le ${dateStr}`);

  autoTable(doc, {
    startY: 34,
    theme: 'plain',
    body: [
      ['Moyenne generale', `${stats?.moyenneGlobale ?? '-'} / 4`],
      ['Evaluations realisees', `${stats?.totalEvaluations ?? 0}`],
      ['Enseignants evalues', `${stats?.totalEnseignantsEvalues ?? 0} / ${stats?.totalEnseignants ?? 0}`],
      ['Matieres evaluees', `${stats?.totalMatieresEvaluees ?? 0} / ${stats?.totalMatieres ?? 0}`],
      ['Reponses collectees', `${stats?.totalReponses ?? 0}`],
    ],
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
  });

  if (parEnseignant?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Enseignant', 'Specialite', 'Moyenne /4', 'Avis']],
      body: parEnseignant.map((e) => [`${e.nom} ${e.prenoms}`, e.specialite || '-', `${e.moyenne}`, `${e.nombreReponses}`]),
      headStyles: { fillColor: BRAND_RGB },
      styles: { fontSize: 9 },
    });
  }

  if (parMatiere?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Matiere', 'Moyenne /4', 'Avis']],
      body: parMatiere.map((m) => [`${m.code} - ${m.libelle}`, `${m.moyenne}`, `${m.nombreReponses}`]),
      headStyles: { fillColor: GREEN_RGB },
      styles: { fontSize: 9 },
    });
  }

  const podium = classement?.meilleurs || [];
  const flop = classement?.moinsBien || [];
  if (podium.length || flop.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Top 5 mieux evalues', 'Moy.', 'A accompagner', 'Moy.']],
      body: Array.from({ length: Math.max(podium.length, flop.length) }).map((_, i) => [
        podium[i] ? `${podium[i].nom} ${podium[i].prenoms}` : '',
        podium[i] ? `${podium[i].moyenne}` : '',
        flop[i] ? `${flop[i].nom} ${flop[i].prenoms}` : '',
        flop[i] ? `${flop[i].moyenne}` : '',
      ]),
      headStyles: { fillColor: ORANGE_RGB },
      styles: { fontSize: 9 },
    });
  }

  doc.save(`bilan-annuel-epcci${annee ? `-${annee}` : ''}.pdf`);
};

/**
 * Fiche de synthese d'un enseignant (SIAD) : decision, tendance, prevision, detail.
 */
export const exportFicheEnseignantPDF = (data, dateStr) => {
  const doc = new jsPDF();
  const nom = `${data.enseignant?.nom || ''} ${data.enseignant?.prenoms || ''}`.trim();
  const deco = DECISIONS[data.categorie];
  entete(doc, `Fiche enseignant - ${nom}`, `Genere le ${dateStr}`);

  autoTable(doc, {
    startY: 34,
    theme: 'plain',
    body: [
      ['Enseignant', nom],
      ['Specialite', data.enseignant?.specialite || '-'],
      ['Moyenne globale', `${data.moyenneGlobale} / 4`],
      ['Prevision', data.previsionFiable ? `${data.prevision} / 4` : 'Historique insuffisant'],
      ['Tendance', data.tendance],
      ['Participation', `${data.participation} %`],
      ['Avis recus', `${data.nombreReponses}`],
      ['Score de risque', `${data.risque} / 100`],
      ['Recommandation', deco?.label || data.categorie],
    ],
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55 } },
  });

  if (data.actions?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Actions recommandees']],
      body: data.actions.map((a) => [a]),
      headStyles: { fillColor: BRAND_RGB },
      styles: { fontSize: 9 },
    });
  }

  if (data.timeline?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Annee', 'Moyenne /4', 'Avis']],
      body: data.timeline.map((t) => [t.annee, `${t.moyenne}`, `${t.nombre}`]),
      headStyles: { fillColor: GREEN_RGB },
      styles: { fontSize: 9 },
    });
  }

  if (data.parCritere?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Critere', 'Moyenne /4']],
      body: data.parCritere.map((c) => [c.libelle, `${c.moyenne}`]),
      headStyles: { fillColor: BRAND_RGB },
      styles: { fontSize: 9 },
    });
  }

  doc.save(`fiche-${nom.replace(/\s+/g, '_') || 'enseignant'}.pdf`);
};
