import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToExcel = <T>(data: T[], fileName: string, columns?: { key: keyof T; title: string }[]): void => {
  let exportData: Record<string, unknown>[];
  
  if (columns) {
    exportData = data.map((row) => {
      const newRow: Record<string, unknown> = {};
      columns.forEach((col) => {
        const value = row[col.key];
        if (typeof value === 'boolean') {
          newRow[col.title] = value ? '是' : '否';
        } else if (value === undefined || value === null) {
          newRow[col.title] = '-';
        } else {
          newRow[col.title] = value;
        }
      });
      return newRow;
    });
  } else {
    exportData = data as unknown as Record<string, unknown>[];
  }

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  
  const colWidths = Object.keys(exportData[0] || {}).map(() => ({ wch: 15 }));
  worksheet['!cols'] = colWidths;
  
  XLSX.utils.book_append_sheet(workbook, worksheet, '数据');
  XLSX.writeFile(workbook, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = async (elementId: string, fileName: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateWeeklyReportPDF = async (
  report: {
    storeName: string;
    period: string;
    coreMetrics: {
      consultationCount: number;
      transactionCount: number;
      conversionRate: number;
      startRate: number;
      completionRate: number;
      totalRevenue: number;
      avgTransactionAmount: number;
      trends?: {
        consultation?: { value: number; isPositive: boolean };
        transaction?: { value: number; isPositive: boolean };
        conversion?: { value: number; isPositive: boolean };
        revenue?: { value: number; isPositive: boolean };
      };
    };
    scheduleData?: Array<{ name: string; doctor: number; consultant: number; treatment: number }>;
    utilizationData?: Array<{ name: string; utilization: number; treatments: number }>;
    keyPoints: Array<{ content: string; suggestion: string; priority: 'high' | 'medium' | 'low' }>;
  },
  fileName: string
): Promise<void> => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  let y = margin;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('光子嫩肤运营周报', pageWidth / 2, y, { align: 'center' });
  y += 8;
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`${report.storeName} · ${report.period}`, pageWidth / 2, y, { align: 'center' });
  y += 15;

  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 10;

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('一、核心经营指标', margin, y);
  y += 8;

  const metrics = [
    ['咨询量', `${report.coreMetrics.consultationCount} 人`, report.coreMetrics.trends?.consultation ? `${report.coreMetrics.trends.consultation.isPositive ? '+' : ''}${(report.coreMetrics.trends.consultation.value * 100).toFixed(1)}%` : '-'],
    ['成交量', `${report.coreMetrics.transactionCount} 人`, report.coreMetrics.trends?.transaction ? `${report.coreMetrics.trends.transaction.isPositive ? '+' : ''}${(report.coreMetrics.trends.transaction.value * 100).toFixed(1)}%` : '-'],
    ['转化率', `${(report.coreMetrics.conversionRate * 100).toFixed(1)}%`, report.coreMetrics.trends?.conversion ? `${report.coreMetrics.trends.conversion.isPositive ? '+' : ''}${(report.coreMetrics.trends.conversion.value * 100).toFixed(1)}%` : '-'],
    ['开疗率', `${(report.coreMetrics.startRate * 100).toFixed(1)}%`, '-'],
    ['完疗率', `${(report.coreMetrics.completionRate * 100).toFixed(1)}%`, '-'],
    ['客单价', `¥${report.coreMetrics.avgTransactionAmount.toLocaleString()}`, '-'],
    ['总营收', `¥${report.coreMetrics.totalRevenue.toLocaleString()}`, report.coreMetrics.trends?.revenue ? `${report.coreMetrics.trends.revenue.isPositive ? '+' : ''}${(report.coreMetrics.trends.revenue.value * 100).toFixed(1)}%` : '-'],
  ];

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setFillColor(22, 93, 255);
  pdf.setTextColor(255, 255, 255);
  const colWidths = [40, 50, 40];
  const tableX = margin;
  
  pdf.rect(tableX, y, colWidths[0], 8, 'F');
  pdf.text('指标', tableX + 2, y + 5.5);
  pdf.rect(tableX + colWidths[0], y, colWidths[1], 8, 'F');
  pdf.text('数值', tableX + colWidths[0] + 2, y + 5.5);
  pdf.rect(tableX + colWidths[0] + colWidths[1], y, colWidths[2], 8, 'F');
  pdf.text('环比', tableX + colWidths[0] + colWidths[1] + 2, y + 5.5);
  y += 8;

  pdf.setTextColor(0, 0, 0);
  metrics.forEach((metric, index) => {
    pdf.setFont('helvetica', index % 2 === 0 ? 'normal' : 'normal');
    if (index % 2 === 0) {
      pdf.setFillColor(245, 245, 245);
      pdf.rect(tableX, y, colWidths[0] + colWidths[1] + colWidths[2], 7, 'F');
    }
    pdf.setFont('helvetica', 'normal');
    pdf.text(metric[0], tableX + 2, y + 5);
    pdf.setFont('helvetica', 'bold');
    pdf.text(metric[1], tableX + colWidths[0] + 2, y + 5);
    pdf.setFont('helvetica', 'normal');
    pdf.text(metric[2], tableX + colWidths[0] + colWidths[1] + 2, y + 5);
    y += 7;
  });

  y += 8;
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('二、本周重点关注事项', margin, y);
  y += 8;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  report.keyPoints.forEach((point, index) => {
    if (y > 250) {
      pdf.addPage();
      y = margin;
    }
    
    const priorityText = point.priority === 'high' ? '【高】' : point.priority === 'medium' ? '【中】' : '【低】';
    const priorityColor = point.priority === 'high' ? [245, 63, 63] : point.priority === 'medium' ? [255, 125, 0] : [0, 180, 42];
    
    pdf.setFillColor(priorityColor[0], priorityColor[1], priorityColor[2]);
    pdf.circle(margin + 3, y - 2, 2, 'F');
    
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${index + 1}. ${point.content}`, margin + 8, y);
    y += 5;
    
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text(`   建议：${point.suggestion}`, margin + 8, y);
    y += 7;
  });

  y += 5;
  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 6;

  pdf.setFontSize(9);
  pdf.setTextColor(150, 150, 150);
  pdf.text(`生成时间：${new Date().toLocaleString('zh-CN')}`, margin, y);
  pdf.text('光子嫩肤经营分析后台', pageWidth - margin, y, { align: 'right' });

  pdf.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateStoreComparisonPDF = async (
  data: Array<{
    storeName: string;
    city: string;
    consultationCount: number;
    transactionCount: number;
    conversionRate: number;
    startRate: number;
    completionRate: number;
    avgTransactionAmount: number;
    totalRevenue: number;
    riskCount: number;
  }>,
  period: string,
  fileName: string
): Promise<void> => {
  const pdf = new jsPDF('l', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 15;
  let y = margin;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text('门店经营对比分析表', pageWidth / 2, y, { align: 'center' });
  y += 7;
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`统计周期：${period}`, pageWidth / 2, y, { align: 'center' });
  y += 12;

  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 10;

  const headers = ['门店', '城市', '咨询量', '成交量', '转化率', '开疗率', '完疗率', '客单价', '总营收', '风险数'];
  const colWidths = [25, 18, 18, 18, 18, 18, 18, 22, 28, 16];
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setFillColor(22, 93, 255);
  pdf.setTextColor(255, 255, 255);
  
  let x = margin;
  headers.forEach((header, i) => {
    pdf.rect(x, y, colWidths[i], 9, 'F');
    pdf.text(header, x + colWidths[i] / 2, y + 6, { align: 'center' });
    x += colWidths[i];
  });
  y += 9;

  pdf.setTextColor(0, 0, 0);
  pdf.setFont('helvetica', 'normal');

  data.forEach((row, index) => {
    if (y > 170) {
      pdf.addPage();
      y = margin + 30;
      
      let x2 = margin;
      pdf.setFillColor(22, 93, 255);
      pdf.setTextColor(255, 255, 255);
      headers.forEach((header, i) => {
        pdf.rect(x2, y - 9, colWidths[i], 9, 'F');
        pdf.text(header, x2 + colWidths[i] / 2, y - 3, { align: 'center' });
        x2 += colWidths[i];
      });
      pdf.setTextColor(0, 0, 0);
    }

    if (index % 2 === 0) {
      pdf.setFillColor(245, 245, 245);
      pdf.rect(margin, y, colWidths.reduce((a, b) => a + b, 0), 8, 'F');
    }

    let xPos = margin;
    const values = [
      row.storeName,
      row.city,
      row.consultationCount.toString(),
      row.transactionCount.toString(),
      `${(row.conversionRate * 100).toFixed(1)}%`,
      `${(row.startRate * 100).toFixed(1)}%`,
      `${(row.completionRate * 100).toFixed(1)}%`,
      `¥${row.avgTransactionAmount.toLocaleString()}`,
      `¥${row.totalRevenue.toLocaleString()}`,
      row.riskCount.toString(),
    ];

    values.forEach((val, i) => {
      if (i >= 3 && i <= 6) {
        const rate = parseFloat(val);
        if (i === 4 || i === 5 || i === 6) {
          if (rate >= 85) {
            pdf.setTextColor(0, 180, 42);
          } else if (rate >= 70) {
            pdf.setTextColor(0, 0, 0);
          } else {
            pdf.setTextColor(245, 63, 63);
          }
        }
      } else if (i === 9) {
        const risk = parseInt(val);
        if (risk === 0) {
          pdf.setTextColor(0, 180, 42);
        } else if (risk <= 3) {
          pdf.setTextColor(255, 125, 0);
        } else {
          pdf.setTextColor(245, 63, 63);
        }
      }
      
      pdf.text(val, xPos + colWidths[i] / 2, y + 5.5, { align: 'center' });
      pdf.setTextColor(0, 0, 0);
      xPos += colWidths[i];
    });

    y += 8;
  });

  y += 8;
  pdf.setDrawColor(200, 200, 200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 5;

  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  pdf.text(`生成时间：${new Date().toLocaleString('zh-CN')}`, margin, y);
  pdf.text('光子嫩肤经营分析后台', pageWidth - margin, y, { align: 'right' });

  pdf.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const downloadFile = (url: string, fileName: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
