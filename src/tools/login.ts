import { ToolHandler } from './types.js';

// In proxy mode, Moll-E owns the Discord connection.
// Login is a no-op — just inform the caller.
export const loginHandler: ToolHandler = async (_args, _context) => {
  return {
    content: [{ type: "text", text: "Proxy mode — Moll-E daemon owns the Discord connection. No login needed." }]
  };
};
