import path from 'node:path';
import ExcelJS from 'exceljs';
import { parseStructuredFile } from '../services/fileParser.js';

const sampleRoot = path.resolve('..', 'sample-data');
const csvPath = path.join(sampleRoot, 'fusion-sample.csv');
const xlsxPath = path.join(sampleRoot, 'fusion-sample.xlsx');
const rows = await parseStructuredFile(csvPath, 'fusion-sample.csv');
const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('Intelligence');

worksheet.columns = Object.keys(rows[0]).map((key) => ({
  header: key,
  key,
  width: Math.min(Math.max(key.length + 6, 16), 34)
}));
worksheet.addRows(rows);
worksheet.getRow(1).font = { bold: true };

await workbook.xlsx.writeFile(xlsxPath);
console.log(`[sample] wrote ${xlsxPath}`);
