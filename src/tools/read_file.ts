import { resolveSafePath } from "../utils";
import * as fs from "node:fs";

// const MAX_READ_BYTES = 1 * 1024 * 1024; // 1 MB

const MAX_READ_BYTES = parseInt(process.env.MAX_READ_BYTES || "1048576", 10);

export async function readFileTool(params: { path: string }) {
  if (!params.path) {
    throw new Error("path is required");
  }

  const fullPath = resolveSafePath(params.path);

  const stat = await fs.promises.stat(fullPath);
  if (!stat.isFile()) {
    throw new Error("Not a file");
  }
  if (stat.size > MAX_READ_BYTES) {
    throw new Error(
      `File is too large (${stat.size} bytes). Max allowed is ${MAX_READ_BYTES}.`
    );
  }

  const content = await fs.promises.readFile(fullPath, "utf8");
  return {
    path: params.path,
    size: stat.size,
    content,
  };
}
