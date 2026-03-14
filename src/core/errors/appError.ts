export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(params: { message: string; statusCode: number; code: string; cause?: unknown }) {
    super(params.message);
    this.name = 'AppError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    if (params.cause) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      (this as unknown as { cause: unknown }).cause = params.cause;
    }
  }
}

export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError;
}
