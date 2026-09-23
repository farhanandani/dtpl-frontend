export interface ApiSuccess<T> {
  status: number;
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  message: string | string[];
  error: string;
  statusCode: number;
}

export interface ApiErrorBody {
  status: number;
  error: string;
  timestamp: string;
  path: string;
  message: string | string[] | ApiErrorDetail;
}
