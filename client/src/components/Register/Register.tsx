import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Credentials } from '../../utils/auth'

type RegisterProps = {
  onRegister: (credentials: Credentials) => Promise<void>
}

export default function Register({
  onRegister,
}: RegisterProps): React.JSX.Element {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      await onRegister({ email, password })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth page__section">
      <h1 className="auth__title">Regístrate</h1>
      <form className="auth__form" onSubmit={(event) => void handleSubmit(event)}>
        <label className="auth__field">
          <span className="auth__label">Correo electrónico</span>
          <input
            className="auth__input"
            type="email"
            name="email"
            placeholder="Correo electrónico"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="auth__field">
          <span className="auth__label">Contraseña</span>
          <input
            className="auth__input"
            type="password"
            name="password"
            placeholder="Contraseña"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button className="auth__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando…' : 'Regístrate'}
        </button>
      </form>
      <p className="auth__caption">
        ¿Ya eres miembro?{' '}
        <Link className="auth__link" to="/signin">
          Inicia sesión aquí
        </Link>
      </p>
    </main>
  )
}
