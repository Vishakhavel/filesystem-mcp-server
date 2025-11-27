import path from "path";

export const ROOT_DIR = path.resolve(
  process.env.MCP_FS_ROOT ?? "/Users/vichu/Desktop/"
);

const DEFAULT_MAX_READ_BYTES = 1_048_576; // 1 MiB fallback for safety

export const MAX_READ_BYTES = (() => {
  const value = process.env.MAX_READ_BYTES;
  if (!value) return DEFAULT_MAX_READ_BYTES;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_READ_BYTES;
})();
