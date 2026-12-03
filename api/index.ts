import type { IncomingMessage, ServerResponse } from 'node:http';
import handler from '../dist-server/handler.mjs';

const apiHandler = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
  await handler(req, res);
};

export default apiHandler;
