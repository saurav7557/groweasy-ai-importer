export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors: string[];
}

export function createSuccessResponse<T>(
  message: string,
  data: T,
  errors: string[] = []
): ApiResponse<T> {
  return {
    success: true,
    message,
    data,
    errors,
  };
}

export function createErrorResponse(
  message: string,
  errors: string[] = [message]
): ApiResponse<null> {
  return {
    success: false,
    message,
    data: null,
    errors,
  };
}
