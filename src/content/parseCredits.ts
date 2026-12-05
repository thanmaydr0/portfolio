import fs from 'node:fs';
import path from 'node:path';

export interface CreditEntry {
  name: string;
  license: string;
  raw: string;
}

export interface CreditsSectionData {
  heading: string;
  entries: CreditEntry[];
}

export interface ParsedCreditsDoc {
  intro: string[];
  sections: CreditsSectionData[];
}

export function parseCreditsMarkdown(markdown: string): ParsedCreditsDoc {
  const lines = markdown.split(/\r?\n/);
  const intro: string[] = [];
  const sections: CreditsSectionData[] = [];
  let currentSection: CreditsSectionData | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('# ')) continue;

    if (trimmed.startsWith('## ')) {
      currentSection = {
        heading: trimmed.replace(/^##\s+/, '').trim(),
        entries: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (trimmed.startsWith('- ')) {
      const body = trimmed.slice(2).trim();
      const boldMatch = body.match(/^\*\*(.+?)\*\*(.*)$/);
      const name = (boldMatch ? boldMatch[1]!.trim() : body.split('—')[0]?.trim() ?? body).replace(/`/g, '');
      const rest = boldMatch ? boldMatch[2]!.trim() : body.slice(name.length).trim();
      const cleaned = rest.replace(/^—\s*/, '').replace(/`/g, '').trim();

      const entry: CreditEntry = {
        name,
        license: cleaned || 'Verified free/open license',
        raw: body.replace(/\*\*/g, '').replace(/`/g, ''),
      };

      if (currentSection) {
        currentSection.entries.push(entry);
      } else {
        sections.push({ heading: 'Attributions', entries: [entry] });
      }
      continue;
    }

    if (!currentSection) {
      intro.push(trimmed.replace(/`/g, ''));
    }
  }

  return { intro, sections };
}

export function loadCreditsFromDocs(rootDir = process.cwd()): ParsedCreditsDoc {
  const filePath = path.join(rootDir, 'docs', 'CREDITS.md');
  if (!fs.existsSync(filePath)) {
    return { intro: [], sections: [] };
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return parseCreditsMarkdown(raw);
}
