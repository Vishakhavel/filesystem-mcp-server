import * as readline from "node:readline";

import { listFilesTool } from "./tools/list_files";
import { readFileTool } from "./tools/read_file";
import { searchInFilesTool } from "./tools/search_files";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: any;
}

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: any;
  error?: { code: number; message: string; data?: any };
}

// --- Utility: write JSON-RPC response to stdout ---

export function sendResponse(resp: JsonRpcResponse) {
  const json = JSON.stringify(resp);
  process.stdout.write(json + "\n");
}

async function handleRequest(req: JsonRpcRequest) {
  const { id, method, params } = req;

  if (!id && id !== 0) {
    // notification or no-id calls – ignore for now
    return;
  }

  try {
    switch (method) {
      case "tools/list":
        return sendResponse({
          jsonrpc: "2.0",
          id,
          result: {
            tools: [
              {
                name: "list_files",
                description: "List files in a directory under the project root",
                inputSchema: {
                  type: "object",
                  properties: {
                    path: {
                      type: "string",
                      description: "Relative directory path",
                    },
                  },
                  required: [],
                },
              },
              {
                name: "read_file",
                description: "Read contents of a file under the project root",
                inputSchema: {
                  type: "object",
                  properties: {
                    path: { type: "string", description: "Relative file path" },
                  },
                  required: ["path"],
                },
              },
              {
                name: "search_in_files",
                description: "Search for a text query under the project root",
                inputSchema: {
                  type: "object",
                  properties: {
                    query: { type: "string" },
                    path: { type: "string" },
                    maxResults: { type: "number" },
                  },
                  required: ["query"],
                },
              },
            ],
          },
        });

      case "tools/call": {
        const { name, arguments: args } = params ?? {};
        if (!name) {
          throw new Error("Tool name is required");
        }

        let result: any;
        if (name === "list_files") {
          result = await listFilesTool(args ?? {});
        } else if (name === "read_file") {
          result = await readFileTool(args ?? {});
        } else if (name === "search_in_files") {
          result = await searchInFilesTool(args ?? {});
        } else {
          throw new Error(`Unknown tool: ${name}`);
        }

        return sendResponse({
          jsonrpc: "2.0",
          id,
          result,
        });
      }

      // optional: basic "ping" or "initialize" support
      case "ping":
        return sendResponse({
          jsonrpc: "2.0",
          id,
          result: "pong",
        });

      default:
        return sendResponse({
          jsonrpc: "2.0",
          id,
          error: {
            code: -32601,
            message: `Method not found: ${method}`,
          },
        });
    }
  } catch (err: any) {
    return sendResponse({
      jsonrpc: "2.0",
      id,
      error: {
        code: -32000,
        message: err?.message || "Internal error",
      },
    });
  }
}

// --- Main: read JSON-RPC lines from stdin ---

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req: JsonRpcRequest;
  try {
    req = JSON.parse(trimmed);
  } catch (e) {
    // invalid JSON
    return;
  }

  handleRequest(req);
});

process.on("SIGINT", () => {
  rl.close();
  process.exit(0);
});
