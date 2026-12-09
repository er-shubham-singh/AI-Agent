import { isAxiosError } from 'axios';

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (isAxiosError(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Server took too long to respond (it may be waking up). Please try again.';
    }
    if (error.request && !error.response) {
      return 'Cannot reach the server. Check your internet connection and try again.';
    }
    return fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
