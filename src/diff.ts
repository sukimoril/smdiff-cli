export type DiffResult = {
  added: string[];
  removed: string[];
  unchanged: number;
};

export function diffUrls(oldUrls: string[], newUrls: string[]): DiffResult {
  const oldSet = new Set(oldUrls);
  const newSet = new Set(newUrls);
  const added = [...newSet].filter((url) => !oldSet.has(url)).sort();
  const removed = [...oldSet].filter((url) => !newSet.has(url)).sort();
  let unchanged = 0;
  for (const url of oldSet) {
    if (newSet.has(url)) {
      unchanged += 1;
    }
  }
  return { added, removed, unchanged };
}

export function formatText(result: DiffResult): string {
  const newline = String.fromCharCode(10);
  const lines: string[] = [];
  lines.push(`added (${result.added.length})`);
  for (const url of result.added) {
    lines.push(`+ ${url}`);
  }
  lines.push(`removed (${result.removed.length})`);
  for (const url of result.removed) {
    lines.push(`- ${url}`);
  }
  lines.push(`unchanged ${result.unchanged}`);
  return lines.join(newline) + newline;
}

export function formatJson(result: DiffResult): string {
  return JSON.stringify(result, null, 2) + String.fromCharCode(10);
}
