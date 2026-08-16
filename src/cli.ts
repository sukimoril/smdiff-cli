import { readSitemap } from './sitemap.ts';
import { diffUrls, formatJson, formatText } from './diff.ts';
import { fileURLToPath } from 'node:url';

export type CliOptions = {
  oldPath: string;
  newPath: string;
  json: boolean;
};

export function usage(): string {
  return [
    'usage: smdiff <old.xml> <new.xml> [--json]',
    '',
    'Print sitemap URLs that were added or removed between two crawls.',
    '',
    'options:',
    '  --json   emit a JSON object instead of text',
    '  --help   show this message',
  ].join(String.fromCharCode(10));
}

export function parseArgs(argv: string[]): CliOptions | null {
  const positional: string[] = [];
  let json = false;
  for (const arg of argv) {
    if (arg === '--json') {
      json = true;
    } else if (arg === '--help' || arg === '-h') {
      return null;
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length !== 2) {
    throw new Error('expected exactly two sitemap paths');
  }
  return { oldPath: positional[0], newPath: positional[1], json };
}

export async function main(argv: string[] = process.argv.slice(2)): Promise<number> {
  let options: CliOptions | null;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    console.error(usage());
    return 2;
  }
  if (options === null) {
    console.log(usage());
    return 0;
  }
  try {
    const [oldUrls, newUrls] = await Promise.all([
      readSitemap(options.oldPath),
      readSitemap(options.newPath),
    ]);
    const result = diffUrls(oldUrls, newUrls);
    process.stdout.write(options.json ? formatJson(result) : formatText(result));
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`smdiff: ${message}`);
    return 2;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().then((code) => {
    process.exitCode = code;
  });
}
