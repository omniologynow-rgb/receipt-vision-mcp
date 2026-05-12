// Logs go to stderr because stdout is reserved for the MCP stdio JSON-RPC stream.
export const logger = {
  info: (msg: string, ...args: unknown[]) => console.error(`[INFO] ${new Date().toISOString()} - ${msg}`, ...args),
  warn: (msg: string, ...args: unknown[]) => console.error(`[WARN] ${new Date().toISOString()} - ${msg}`, ...args),
  error: (msg: string, ...args: unknown[]) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`, ...args),
};
