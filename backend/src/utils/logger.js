const winston = require('winston');
const env = require('../config/env');

const { combine, timestamp, printf, colorize, errors, json, splat } =
  winston.format;

const consoleFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  errors({ stack: true }),
  splat(),
  printf(({ level, message, timestamp: ts, stack, service, ...meta }) => {
    const metaKeys = Object.keys(meta).filter((k) => k !== 'service');
    const metaStr = metaKeys.length
      ? ` ${JSON.stringify(
          metaKeys.reduce((acc, k) => ({ ...acc, [k]: meta[k] }), {})
        )}`
      : '';
    return `${ts} [${level}] ${stack || message}${metaStr}`;
  })
);

const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  defaultMeta: { service: 'roomai' },
  transports: [new winston.transports.Console({ format: consoleFormat })],
  exitOnError: false,
});

if (env.LOG_FILE) {
  logger.add(
    new winston.transports.File({
      filename: env.LOG_FILE,
      format: combine(timestamp(), errors({ stack: true }), json()),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
    })
  );
}

module.exports = logger;
