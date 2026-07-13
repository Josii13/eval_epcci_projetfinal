import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { appreciationLabel } from './constants.js';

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
  doc.setFillColor(22, 119, 255);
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
    headStyles: { fillColor: [22, 119, 255] },
    styles: { fontSize: 9 },
  });

  // Repartition des appreciations
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [['Appreciation', 'Nombre de reponses']],
    body: repartition.map((r) => [`${appreciationLabel(r._id)} (${r._id})`, `${r.nombre}`]),
    headStyles: { fillColor: [82, 196, 26] },
    styles: { fontSize: 9 },
  });

  // Commentaires
  if (commentaires?.length) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [['Commentaires des etudiants']],
      body: commentaires.map((c) => [c.commentaire]),
      headStyles: { fillColor: [250, 173, 20] },
      styles: { fontSize: 9 },
    });
  }

  doc.save(`rapport-${campagne.matiere?.code || 'campagne'}-${enseignant.replace(/\s+/g, '_')}.pdf`);
};
