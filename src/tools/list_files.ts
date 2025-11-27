import { resolveSafePath } from "../utils";
import * as fs from "node:fs";

export async function listFilesTool(params: { path?: string }) {
  const relPath = params.path ?? ".";
  const fullPath = resolveSafePath(relPath);

  const entries = await fs.promises.readdir(fullPath, {
    withFileTypes: true,
  });

  return entries.map((e) => ({
    name: e.name,
    isDirectory: e.isDirectory(),
    isFile: e.isFile(),
  }));
}
