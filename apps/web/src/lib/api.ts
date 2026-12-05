
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured.");
}

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

interface ApiOptions extends RequestInit {
  credentials?: RequestCredentials;
}

function getRequestUrl(endpoint: string): string {
  const normalizedApiUrl = API_URL.replace(/\/+$/, "");

  return typeof window === "undefined"
    ? `${normalizedApiUrl}${endpoint}`
    : `/api/backend${endpoint}`;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      result.message || "Something went wrong. Please try again.",
      response.status,
    );
  }

  return result as T;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const response = await fetch(getRequestUrl(endpoint), {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  return parseResponse<T>(response);
}

export async function apiUpload<T>(
  endpoint: string,
  formData: FormData,
): Promise<T> {
  const response = await fetch(getRequestUrl(endpoint), {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  return parseResponse<T>(response);
}
