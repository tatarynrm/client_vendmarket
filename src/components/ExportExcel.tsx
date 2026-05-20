'use client';

import React from 'react';
import * as XLSX from 'xlsx';
import { FaFileExcel } from 'react-icons/fa';

export default function ExportExcel({ apiData, fileName }) {
  const exportToCSV = (data, name) => {
    // Format data slightly if needed for better excel reading
    const formattedData = data.map((item, index) => ({
      '#': index + 1,
      'Компанія': item.company_name || 'Невідомо',
      'Статус': item.status_name || 'Невідомо',
      'Дата і час': new Date(item.created_at).toLocaleString('uk-UA'),
      'Вартість (грн)': Number(item.price || 0).toFixed(2),
    }));

    const ws = XLSX.utils.json_to_sheet(formattedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SMS Logs');
    
    // Auto-fit column widths
    const maxCols = Object.keys(formattedData[0] || {}).length;
    const wscols = [];
    for (let i = 0; i < maxCols; i++) {
      wscols.push({ wch: 20 }); // standard width
    }
    ws['!cols'] = wscols;

    XLSX.writeFile(wb, `${name || 'Звіт'}.xlsx`);
  };

  return (
    <button 
      className="btn btn-primary" 
      onClick={() => exportToCSV(apiData, fileName)}
      style={{
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        boxShadow: '0 0 15px rgba(16, 185, 129, 0.25)',
        color: '#ffffff'
      }}
    >
      <FaFileExcel />
      <span>Експорт в Excel</span>
    </button>
  );
}

