declare module '*.mjs' {
  import type { IncomingMessage, ServerResponse } from 'node:http';
  const handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>;
  export default handler;
}
