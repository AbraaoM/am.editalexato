// Ponte para rodar com Vitest os testes escritos para node:test (describe/it/beforeEach/afterEach/mock.timers).
import { afterEach, beforeEach, describe, it, vi } from "vitest";

export { afterEach, beforeEach, describe, it };

export const mock = {
  timers: {
    enable(opts?: { apis?: string[]; now?: number }) {
      const toFake = (opts?.apis ?? ["Date"]).filter((a) => a === "Date") as ["Date"];
      vi.useFakeTimers({ toFake: toFake.length ? toFake : ["Date"] });
      if (opts?.now !== undefined) vi.setSystemTime(opts.now);
    },
    setTime(now: number) {
      vi.setSystemTime(now);
    },
    reset() {
      vi.useRealTimers();
    },
  },
};
