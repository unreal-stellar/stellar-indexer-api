import pino, { type Logger, type LoggerOptions } from "pino";
import type { EnvType } from "@stellar-indexer/shared";

export interface LoggerConfig {
  level?: string;
  env?: EnvType;
  service?: string;
  version?: string;
  pretty?: boolean;
}

let logger: Logger;

export function createLogger(config: LoggerConfig = {}): Logger {
  const {
    level = process.env["LOG_LEVEL"] ?? "info",
    env = (process.env["NODE_ENV"] as EnvType) ?? "development",
    service = "stellar-indexer",
    version = process.env["APP_VERSION"] ?? "1.0.0",
    pretty = env === "development",
  } = config;

  const options: LoggerOptions = {
    level,
    base: { service, version, env },
    timestamp: pino.stdTimeFunctions.isoTime,
    serializers: {
      err: pino.stdSerializers.err,
      req: pino.stdSerializers.req,
      res: pino.stdSerializers.res,
    },
  };

  if (pretty) {
    return pino({
      ...options,
      transport: {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      },
    });
  }

  return pino(options);
}

export function getLogger(): Logger {
  if (!logger) {
    logger = createLogger();
  }
  return logger;
}

export function initializeLogger(config: LoggerConfig = {}): Logger {
  logger = createLogger(config);
  return logger;
}

export function createChildLogger(bindings: Record<string, unknown>): Logger {
  return getLogger().child(bindings);
}
