export interface ToolResponse {
  content: { type: string; text: string }[];
  isError?: boolean;
  [key: string]: unknown;
}

// ToolContext is now empty — all operations go through proxyToMolle.
// Kept as a type so handler signatures stay stable.
export interface ToolContext {}

export type ToolHandler<T = any> = (args: T, context: ToolContext) => Promise<ToolResponse>;
