import type { IncomingMessage, ServerResponse } from "node:http";

export declare function bookingHandler(
  audience: "customer" | "staff",
  env?: NodeJS.ProcessEnv,
  request?: typeof fetch,
): (req: IncomingMessage & { body?: unknown }, res: ServerResponse) => Promise<void>;
