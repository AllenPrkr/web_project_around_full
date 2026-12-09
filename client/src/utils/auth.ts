import type { UserData } from '../types/types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

export const TOKEN_STORAGE_KEY = 'jwt'

export type Credentials = {
  email: string
  password: string
}

type SignInResponse = UserData & {
  token: string
}

type ApiError = {
  message?: string
}

async function request<T>(endpoint: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, options)

  if (response.ok) {
    return (await response.json()) as T
  }

  let message = `Error ${response.status}: ${response.statusText}`

  try {
    const error = (await response.json()) as ApiError
    message = error.message ?? message
  } catch {
    // La API puede responder sin un cuerpo JSON.
  }

  throw new Error(message)
}

export async function register(credentials: Credentials): Promise<UserData> {
  return await request<UserData>('/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}

export async function authorize(credentials: Credentials): Promise<SignInResponse> {
  return await request<SignInResponse>('/signin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}

export async function checkToken(token: string): Promise<UserData> {
  return await request<UserData>('/users/me', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
}
