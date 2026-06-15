export const logger = {
  debug(...args: unknown[]): void {
    if (process.env.REPOX_DEBUG) {
      console.error("[debug]", ...args);
    }
  },

  verbose(...args: unknown[]): void {
    if (process.env.REPOX_VERBOSE) {
      console.error("[verbose]", ...args);
    }
  },

  info(...args: unknown[]): void {
    console.error("[info]", ...args);
  },

  error(...args: unknown[]): void {
    console.error("[error]", ...args);
  },
};
