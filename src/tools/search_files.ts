import { resolveSafePath } from "../utils";
import { ROOT_DIR } from "../config";
import * as fs from "node:fs";
import path from "node:path";

interface SearchParams {
  query: string;
  path?: string; // optional subfolder
  maxResults?: number;
}

export async function searchInFilesTool(params: SearchParams) {
  const { query, path: relPath = ".", maxResults = 50 } = params;
  if (!query) {
    throw new Error("query is required");
  }

  const root = resolveSafePath(relPath);
  const results: {
    file: string;
    lineNumber: number;
    line: string;
  }[] = [];

  async function walk(dir: string) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        // crude filter to avoid binaries
        if (/\.(png|jpg|jpeg|gif|pdf|zip|gz|exe|dll)$/i.test(entry.name)) {
          continue;
        }
        const rel = path.relative(ROOT_DIR, full);
        const content = await fs.promises
          .readFile(full, "utf8")
          .catch(() => "");
        if (!content) continue;

        const lines = content.split(/\r?\n/);
        lines.forEach((ln, idx) => {
          if (ln.includes(query)) {
            results.push({
              file: rel,
              lineNumber: idx + 1,
              line: ln,
            });
          }
        });

        if (results.length >= maxResults) {
          return;
        }
      }
      if (results.length >= maxResults) {
        return;
      }
    }
  }

  await walk(root);

  return {
    query,
    count: results.length,
    results,
  };
}
