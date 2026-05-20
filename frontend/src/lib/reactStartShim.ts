type HandlerArgs<TData = unknown, TContext = unknown> = {
  data: TData;
  context: TContext;
};

export function useServerFn<T extends (...args: any[]) => any>(fn: T): T {
  return fn;
}

export function createMiddleware() {
  return {
    server: <T extends (args: any) => any>(fn: T) => fn,
  };
}

export function createServerFn(_opts?: { method?: string }) {
  let validator: ((data: unknown) => unknown) | undefined;

  const chain = {
    middleware: (_mw: unknown) => chain,
    inputValidator: (v: (data: unknown) => unknown) => {
      validator = v;
      return chain;
    },
    handler: <TData = unknown, TResult = unknown>(
      fn: (args: HandlerArgs<TData, unknown>) => Promise<TResult> | TResult,
    ) => {
      return async (input?: TData | { data?: TData }) => {
        const raw = (
          input &&
          typeof input === "object" &&
          "data" in (input as Record<string, unknown>)
            ? (input as { data?: TData }).data
            : input
        ) as TData;
        const parsed = validator ? (validator(raw) as TData) : raw;
        return fn({ data: parsed, context: {} });
      };
    },
  };

  return chain;
}
