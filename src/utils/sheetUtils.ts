import * as XLSX from 'xlsx';
import { PatientDetails } from '../types';

export function exportToSheet(details: PatientDetails) {
  const data = [
    {
      'Name of Patient': details.name || '',
      'Age of Patient': details.age || '',
      'Identifying Number': details.identifyingNumber || '',
      'Date of Surgery': details.dateOfSurgery || '',
      'Diagnosis': details.diagnosis || '',
      'Surgery Done': details.surgeryDone || '',
      'Other Details': details.otherDetails || ''
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Patient Details');

  const fileName = `Patient_Details_${details.name ? details.name.replace(/ /g, '_') : 'Unknown'}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
