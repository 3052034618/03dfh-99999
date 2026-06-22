import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToExcel = <T>(data: T[], fileName: string, columns?: { key: keyof T; title: string }[]): void => {
  let exportData: Record<string, unknown>[];
  
  if (columns) {
    exportData = data.map((row) => {
      const newRow: Record<string, unknown> = {};
      columns.forEach((col) => {
        newRow[col.title] = row[col.key];
      });
      return newRow;
    });
  } else {
    exportData = data as unknown as Record<string, unknown>[];
  }

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportToPDF = async (elementId: string, fileName: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(`${fileName}.pdf`);
};

export const downloadFile = (url: string, fileName: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const generateWeeklyReportContent = (report: {
  storeName: string;
  weekStart: string;
  weekEnd: string;
  keyMetrics: {
    consultationCount: number;
    dealCount: number;
    dealRate: number;
    startRate: number;
    completeRate: number;
    revenue: number;
  };
  suggestions: string[];
}): string => {
  return `
【${report.storeName}】光子嫩肤周报
报告周期：${report.weekStart} 至 ${report.weekEnd}

一、核心指标
- 咨询量：${report.keyMetrics.consultationCount} 人
- 成交量：${report.keyMetrics.dealCount} 人
- 成交率：${(report.keyMetrics.dealRate * 100).toFixed(1)}%
- 开疗率：${(report.keyMetrics.startRate * 100).toFixed(1)}%
- 完疗率：${(report.keyMetrics.completeRate * 100).toFixed(1)}%
- 营收：¥${report.keyMetrics.revenue.toLocaleString()}

二、运营建议
${report.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

---
生成时间：${new Date().toLocaleString('zh-CN')}
  `.trim();
};
