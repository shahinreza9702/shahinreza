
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

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const normalizedApiUrl = API_URL.replace(/\/+$/, "");

  const requestUrl =
    typeof window === "undefined"
      ? `${normalizedApiUrl}${endpoint}`
      : `/api/backend${endpoint}`;

  const response = await fetch(requestUrl, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      result.message || "Something went wrong. Please try again.",
      response.status,
    );
  }

  return result as T;
}
