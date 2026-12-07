import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import { logger } from "../utils/logger";

export const requestLogger = pinoHttp({
  logger,
  // Every request gets an id, so you can follow it through the log
  genReqId: (req, res) => {
    const incoming = req.headers["x-request-id"];
    const id =
      typeof incoming === "string" && incoming.length <= 100 ? incoming : randomUUID();
    res.setHeader("x-request-id", id);
    return id;
  },
  // Uptime pings would flood the log
  autoLogging: {
    ignore: (req) => (req.url ?? "").startsWith("/api/health"),
  },
  customLogLevel: (_req, res, err) =>
    err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});