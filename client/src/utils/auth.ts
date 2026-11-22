const AUTH_BASE_URL = 'https://se-register-api.en.tripleten-services.com/v1'

export const TOKEN_STORAGE_KEY = 'jwt'

export type Credentials = {
  email: string
  password: string
}

export type AuthUser = {
  _id: string
  email: string
}

type SignUpResponse = {
  data: AuthUser
}

type SignInResponse = {
  token: string
}

type UserResponse = {
  data: AuthUser
}

type ApiError = {
  message?: string
}

async function request<T>(endpoint: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${AUTH_BASE_URL}${endpoint}`, options)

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

export async function register(credentials: Credentials): Promise<AuthUser> {
  const response = await request<SignUpResponse>('/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  return response.data
}

export async function authorize(credentials: Credentials): Promise<string> {
  const response = await request<SignInResponse>('/signin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  return response.token
}

export async function checkToken(token: string): Promise<AuthUser> {
  const response = await request<UserResponse>('/users/me', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  return response.data
}
