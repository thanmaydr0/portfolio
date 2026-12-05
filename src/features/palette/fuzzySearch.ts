export interface PaletteSearchItem {
  id: string;
  group: 'Action' | 'Page' | 'Project' | 'Skill';
  title: string;
  subtitle: string;
  keywords: string;
}

export function fuzzyScore(query: string, item: PaletteSearchItem): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const title = item.title.toLowerCase();
  const sub = item.subtitle.toLowerCase();
  const hay = `${title} ${sub} ${item.keywords.toLowerCase()}`;

  if (title === q) return 1000;
  if (title.startsWith(q)) return 850 - title.length;
  if (title.includes(q)) return 700 - title.indexOf(q);
  if (hay.includes(q)) return 520 - hay.indexOf(q);

  // Ordered subsequence matching across combined text
  let qi = 0;
  let score = 0;
  let streak = 0;
  for (let hi = 0; hi < hay.length && qi < q.length; hi++) {
    if (hay[hi] === q[qi]) {
      streak += 1;
      score += 10 + streak * 6;
      qi += 1;
    } else {
      streak = 0;
    }
  }

  return qi === q.length ? score : 0;
}

export function rankPaletteItems<T extends PaletteSearchItem>(items: T[], query: string): T[] {
  if (!query.trim()) return items.slice(0, 18);
  return items
    .map((item) => ({ item, score: fuzzyScore(query, item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 16)
    .map((entry) => entry.item);
}
