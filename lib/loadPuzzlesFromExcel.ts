import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';

export interface ClueEntry {
  clue: string;
  answer: string;
  row: number;
  col: number;
}

export interface CrosswordPuzzle {
  id: string;
  title: string;
  theme: string;
  data: {
    across: Record<number, ClueEntry>;
    down: Record<number, ClueEntry>;
  };
}

const SKIP_TABS = new Set(['draft', 'template', 'analytics']);

function parseCell(raw: unknown): { clueNum: number | null; letter: string | null } {
  if (raw === null || raw === undefined) return { clueNum: null, letter: null };
  const str = String(raw).trim();
  if (!str) return { clueNum: null, letter: null };

  const supMap: Record<string, string> = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
  };

  const normalized = str.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => supMap[ch] ?? ch);
  const match = normalized.match(/^(\d+)?\s*([A-Za-z])$/);
  if (!match) return { clueNum: null, letter: null };

  return {
    clueNum: match[1] ? Number(match[1]) : null,
    letter: match[2].toUpperCase(),
  };
}

export async function loadPuzzlesFromExcel(): Promise<CrosswordPuzzle[]> {
  'use cache';

  const filePath = path.join(process.cwd(), 'data', 'crosswords.xlsx');
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

  const puzzles: CrosswordPuzzle[] = [];

  for (const sheetName of workbook.SheetNames) {
    if (SKIP_TABS.has(sheetName.trim().toLowerCase())) continue;

    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: null,
    });

    if (!rows.length) continue;

    const rawTheme = rows[0]?.[24] ? String(rows[0][24]).trim() : '';
    const theme = rawTheme.replace(/^THEME:\s*/i, '').trim() || 'General';

    const letters: (string | null)[][] = Array.from({ length: 21 }, () =>
      Array(21).fill(null)
    );
    const clueStarts = new Map<number, { row: number; col: number }>();

    for (let r = 0; r < 21; r++) {
      for (let c = 0; c < 21; c++) {
        const { clueNum, letter } = parseCell(rows[r + 1]?.[c + 1]);
        letters[r][c] = letter;
        if (clueNum !== null) {
          clueStarts.set(clueNum, { row: r, col: c });
        }
      }
    }

    const acrossClues = new Map<number, string>();
    const downClues = new Map<number, string>();
    let mode: 'ACROSS' | 'DOWN' | null = null;

    for (let r = 1; r < rows.length; r++) {
      const numCell = rows[r]?.[23];
      const textCell = rows[r]?.[24];
      const textStr =
        textCell !== null && textCell !== undefined ? String(textCell).trim() : '';

      if (textStr.toUpperCase() === 'ACROSS') {
        mode = 'ACROSS';
        continue;
      }
      if (textStr.toUpperCase() === 'DOWN') {
        mode = 'DOWN';
        continue;
      }

      if (mode && numCell !== null && numCell !== undefined && textStr) {
        const num = Number(String(numCell).trim());
        if (!Number.isNaN(num)) {
          if (mode === 'ACROSS') acrossClues.set(num, textStr);
          if (mode === 'DOWN') downClues.set(num, textStr);
        }
      }
    }

    if (acrossClues.size === 0 && downClues.size === 0) continue;

    const across: Record<number, ClueEntry> = {};
    for (const [num, clue] of acrossClues.entries()) {
      const start = clueStarts.get(num);
      if (!start) continue;
      let answer = '';
      let c = start.col;
      while (c < 21 && letters[start.row][c]) {
        answer += letters[start.row][c];
        c++;
      }
      if (answer) {
        across[num] = { clue, answer, row: start.row, col: start.col };
      }
    }

    const down: Record<number, ClueEntry> = {};
    for (const [num, clue] of downClues.entries()) {
      const start = clueStarts.get(num);
      if (!start) continue;
      let answer = '';
      let r = start.row;
      while (r < 21 && letters[r][start.col]) {
        answer += letters[r][start.col];
        r++;
      }
      if (answer) {
        down[num] = { clue, answer, row: start.row, col: start.col };
      }
    }

    puzzles.push({
      id: sheetName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: sheetName,
      theme,
      data: { across, down },
    });
  }

  return puzzles.reverse();
}