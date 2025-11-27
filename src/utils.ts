// --- Simple path guard helper ---

import path from "node:path";
import { ROOT_DIR } from "./config";

export function resolveSafePath(relativePath: string): string {
  const full = path.resolve(ROOT_DIR, relativePath || ".");
  if (!full.startsWith(ROOT_DIR)) {
    throw new Error("Access outside ROOT_DIR is not allowed");
  }
  return full;
}
