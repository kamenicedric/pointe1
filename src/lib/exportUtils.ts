import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AttendanceExportData {
  date: string;
  employeeName: string;
  site: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: string;
  gpsVerified: boolean;
  biometricVerified: boolean;
}

const statusLabels: Record<string, string> = {
  present: 'Présent',
  late: 'Retard',
  absent: 'Absent',
  pending: 'En attente',
};

export const exportToExcel = (data: AttendanceExportData[], filename: string) => {
  const formattedData = data.map((row) => ({
    Date: row.date,
    Employé: row.employeeName,
    Site: row.site,
    'Heure d\'arrivée': row.checkInTime || '-',
    'Heure de départ': row.checkOutTime || '-',
    Statut: statusLabels[row.status] || row.status,
    'GPS Vérifié': row.gpsVerified ? 'Oui' : 'Non',
    'Biométrie Vérifiée': row.biometricVerified ? 'Oui' : 'Non',
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Présences');

  // Set column widths
  worksheet['!cols'] = [
    { wch: 12 }, // Date
    { wch: 25 }, // Employé
    { wch: 20 }, // Site
    { wch: 15 }, // Heure arrivée
    { wch: 15 }, // Heure départ
    { wch: 12 }, // Statut
    { wch: 12 }, // GPS
    { wch: 15 }, // Biométrie
  ];

  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export const exportToPDF = (data: AttendanceExportData[], filename: string, title: string) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(16);
  doc.text(title, 14, 20);

  // Date
  doc.setFontSize(10);
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 14, 28);

  const tableData = data.map((row) => [
    row.date,
    row.employeeName,
    row.site,
    row.checkInTime || '-',
    row.checkOutTime || '-',
    statusLabels[row.status] || row.status,
  ]);

  autoTable(doc, {
    head: [['Date', 'Employé', 'Site', 'Arrivée', 'Départ', 'Statut']],
    body: tableData,
    startY: 35,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [41, 65, 114], // Primary color
      textColor: 255,
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`${filename}.pdf`);
};
