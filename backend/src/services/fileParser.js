import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import ExcelJS from 'exceljs';

const extensionFor = (fileName) => path.extname(fileName).toLowerCase();

const normalizeCellValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'object') {
    if (value.text) {
      return value.text;
    }
    if (value.result !== undefined) {
      return value.result;
    }
    if (value.hyperlink) {
      return value.hyperlink;
    }
    if (Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join('');
    }
  }

  return value;
};

const parseWorkbook = async (buffer) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    return [];
  }

  const headerRow = worksheet.getRow(1);
  const headers = [];
  headerRow.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
    headers[columnNumber] = String(normalizeCellValue(cell.value)).trim();
  });

  const rows = [];
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const record = {};
    headers.forEach((header, columnNumber) => {
      if (header) {
        record[header] = normalizeCellValue(row.getCell(columnNumber).value);
      }
    });

    if (Object.values(record).some((value) => value !== '')) {
      rows.push(record);
    }
  });

  return rows;
};

export const parseStructuredBuffer = async (buffer, fileName) => {
  const extension = extensionFor(fileName);

  if (extension === '.csv') {
    return parse(buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true
    });
  }

  if (extension === '.json') {
    const parsed = JSON.parse(buffer.toString('utf8'));
    return Array.isArray(parsed) ? parsed : parsed.items || parsed.records || [parsed];
  }

  if (extension === '.xlsx') {
    return parseWorkbook(buffer);
  }

  throw new Error(`Unsupported structured file type: ${extension}`);
};

export const parseStructuredFile = async (filePath, originalName) => {
  const buffer = fs.readFileSync(filePath);
  return parseStructuredBuffer(buffer, originalName);
};
