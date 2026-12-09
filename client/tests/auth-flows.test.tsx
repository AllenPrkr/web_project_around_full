import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/components/App'
import Header from '../src/components/Header/Header'
import api from '../src/utils/api'
import { authorize, checkToken, register } from '../src/utils/auth'

vi.mock('../src/utils/api', () => ({
  default: {
    getUserInfo: vi.fn(),
    getInitialCards: vi.fn(),
    updateUserInfo: vi.fn(),
    updateAvatar: vi.fn(),
    addCard: vi.fn(),
    deleteCard: vi.fn(),
    addLike: vi.fn(),
    removeLike: vi.fn(),
  },
}))

vi.mock('../src/utils/auth', () => ({
  TOKEN_STORAGE_KEY: 'jwt',
  register: vi.fn(),
  authorize: vi.fn(),
  checkToken: vi.fn(),
}))

const profile = {
  _id: 'user-1',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  about: 'Exploradora',
  avatar: 'https://example.com/avatar.jpg',
}

describe('autenticación y rutas', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState({}, '', '/')
    vi.mocked(api.getUserInfo).mockResolvedValue(profile)
    vi.mocked(api.getInitialCards).mockResolvedValue([])
  })

  it('redirige a un visitante a inicio de sesión', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Inicia sesión' }),
    ).toBeInTheDocument()
    expect(window.location.pathname).toBe('/signin')
    expect(api.getUserInfo).not.toHaveBeenCalled()
  })

  it('restaura una sesión sin pasar por la pantalla de inicio', async () => {
    localStorage.setItem('jwt', 'valid-token')
    vi.mocked(checkToken).mockResolvedValue(profile)

    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Comprobando sesión')
    expect(
      await screen.findByRole('heading', { name: 'Ada Lovelace' }),
    ).toBeInTheDocument()
    expect(screen.getByText('ada@example.com')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('registra, informa el resultado y termina en inicio de sesión', async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, '', '/signup')
    vi.mocked(register).mockResolvedValue({
      _id: 'auth-user-1',
      email: 'ada@example.com',
      name: 'Jacques Cousteau',
      about: 'Explorador',
      avatar: 'https://example.com/avatar.jpg',
    })

    render(<App />)
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.com')
    await user.type(screen.getByLabelText('Contraseña'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Regístrate' }))

    await waitFor(() =>
      expect(register).toHaveBeenCalledWith({
        email: 'ada@example.com',
        password: 'secret123',
      }),
    )
    expect(
      screen.getByRole('dialog', { name: '¡Correcto! Ya estás registrado.' }),
    ).toBeInTheDocument()
    expect(window.location.pathname).toBe('/signin')
  })

  it('inicia y cierra sesión, guardando y eliminando el token', async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, '', '/signin')
    vi.mocked(authorize).mockResolvedValue({
      token: 'new-token',
      ...profile,
    })

    render(<App />)
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.com')
    await user.type(screen.getByLabelText('Contraseña'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }))

    expect(
      await screen.findByRole('heading', { name: 'Ada Lovelace' }),
    ).toBeInTheDocument()
    expect(localStorage.getItem('jwt')).toBe('new-token')

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(localStorage.getItem('jwt')).toBeNull()
    expect(window.location.pathname).toBe('/signin')
  })
})

describe('cabecera móvil autenticada', () => {
  it('abre el menú de cuenta y permite cerrar sesión', async () => {
    const user = userEvent.setup()
    const handleSignOut = vi.fn()

    render(
      <MemoryRouter>
        <Header
          loggedIn
          email="ada@example.com"
          onSignOut={handleSignOut}
        />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))

    const accountPanel = document.querySelector('.header__mobile-account')
    expect(accountPanel).not.toBeNull()
    expect(
      within(accountPanel as HTMLElement).getByText('ada@example.com'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Cerrar menú' }),
    ).toHaveAttribute('aria-expanded', 'true')

    await user.click(
      within(accountPanel as HTMLElement).getByRole('button', {
        name: 'Cerrar sesión',
      }),
    )
    expect(handleSignOut).toHaveBeenCalledOnce()
  })
})
