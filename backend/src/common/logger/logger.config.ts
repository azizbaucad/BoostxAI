import { WinstonModuleOptions } from "nest-winston";
import * as winston from "winston";

const { combine, timestamp, json, colorize, printf, errors } = winston.format;

const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: "HH:mm:ss" }),
  errors({ stack: true }),
  printf(({ timestamp, level, message, context, trace, ...meta }) => {
    const ctx = context ? `[${context}] ` : "";
    const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
    const stack = trace ? `\n${trace}` : "";
    return `${timestamp} ${level} ${ctx}${message}${extra}${stack}`;
  })
);

const prodFormat = combine(timestamp(), errors({ stack: true }), json());

export function createLoggerConfig(env: string): WinstonModuleOptions {
  return {
    transports: [
      new winston.transports.Console({
        format: env === "production" ? prodFormat : devFormat,
        level: env === "production" ? "info" : "debug",
      }),
      ...(env === "production"
        ? [
            new winston.transports.File({
              filename: "logs/error.log",
              level: "error",
              format: prodFormat,
              maxsize: 10 * 1024 * 1024, // 10MB
              maxFiles: 5,
            }),
          ]
        : []),
    ],
  };
}
