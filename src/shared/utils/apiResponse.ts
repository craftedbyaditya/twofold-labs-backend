export type ApiError = {
  code: string;
  details?: unknown;
};

export type ApiResponsePayload<T> = {
  success: boolean;
  message: string;
  data: T | null;
  error: ApiError | null;
};

export class ApiResponse {
  static success<T>(message: string, data: T): ApiResponsePayload<T> {
    return {
      success: true,
      message,
      data,
      error: null,
    };
  }

  static error(message: string, code: string, details?: unknown): ApiResponsePayload<null> {
    return {
      success: false,
      message,
      data: null,
      error: {
        code,
        ...(details === undefined ? {} : { details }),
      },
    };
  }
}
