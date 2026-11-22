import logo from '../../images/logo.svg'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

type HeaderProps = {
  loggedIn: boolean
  email: string
  onSignOut: () => void
}

function Header({ loggedIn, email, onSignOut }: HeaderProps): React.JSX.Element {
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const authLink = location.pathname === '/signup'
    ? { label: 'Inicia sesión', to: '/signin' }
    : { label: 'Regístrate', to: '/signup' }

  const handleSignOut = (): void => {
    setIsMenuOpen(false)
    onSignOut()
  }

  return (
    <>
      {loggedIn && isMenuOpen && (
        <div className="header__mobile-account">
          <span className="header__email">{email}</span>
          <button className="header__action" type="button" onClick={handleSignOut}>
            Cerrar sesión
          </button>
        </div>
      )}
      <header className="header page__section">
      <img
        src={logo}
        alt="Around the U.S logo"
        className="logo header__logo"
      />
      {loggedIn ? (
        <div className="header__session header__session_type_desktop">
          <span className="header__email">{email}</span>
          <button className="header__action" type="button" onClick={handleSignOut}>
            Cerrar sesión
          </button>
        </div>
      ) : (
        <Link className="header__action" to={authLink.to}>
          {authLink.label}
        </Link>
      )}
      {loggedIn && (
        <button
          className={`header__menu-button ${isMenuOpen ? 'header__menu-button_open' : ''}`}
          type="button"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>
      )}
      </header>
    </>
  )
}

export default Header
