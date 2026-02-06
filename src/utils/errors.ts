export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public responseBody?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get exitCode(): number {
    switch (this.statusCode) {
      case 401:
        return 2;
      case 402:
        return 3;
      case 429:
        return 4;
      default:
        return 1;
    }
  }
}

export function handleError(err: unknown): never {
  if (err instanceof ApiError) {
    process.stderr.write(`Error: ${err.message}\n`);
    return process.exit(err.exitCode) as never;
  }
  if (err instanceof Error) {
    process.stderr.write(`Error: ${err.message}\n`);
  } else {
    process.stderr.write(`Error: ${String(err)}\n`);
  }
  return process.exit(1) as never;
}
