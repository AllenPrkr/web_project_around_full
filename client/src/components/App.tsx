import { useCallback, useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import CurrentUserContext from '../contexts/CurrentUserContext'
import { getErrorMessage } from '../hooks/useAsyncAction'
import type {
  AvatarFormData,
  CardData,
  CardFormData,
  PopupConfig,
  UserData,
  UserFormData,
} from '../types/types'
import api from '../utils/api'
import {
  authorize,
  checkToken,
  register,
  TOKEN_STORAGE_KEY,
  type Credentials,
} from '../utils/auth'
import Footer from './Footer/Footer'
import Header from './Header/Header'
import InfoTooltip from './InfoTooltip/InfoTooltip'
import Login from './Login/Login'
import Main from './Main/Main'
import ProtectedRoute from './ProtectedRoute/ProtectedRoute'
import Register from './Register/Register'

type Feedback = {
  type: 'error' | 'success'
  message: string
}

type TooltipState = {
  isOpen: boolean
  isSuccess: boolean
  message: string
}

const CLOSED_TOOLTIP: TooltipState = {
  isOpen: false,
  isSuccess: false,
  message: '',
}

async function getInitialData(): Promise<[UserData, CardData[]]> {
  return await Promise.all([api.getUserInfo(), api.getInitialCards()])
}

function AppContent(): React.JSX.Element {
  const navigate = useNavigate()
  const [initialToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  )
  const [currentUser, setCurrentUser] = useState<UserData | null>(null)
  const [cards, setCards] = useState<CardData[]>([])
  const [popup, setPopup] = useState<PopupConfig | null>(null)
  const [isInitialLoading, setIsInitialLoading] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [loggedIn, setLoggedIn] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [isAuthChecking, setIsAuthChecking] = useState(initialToken !== null)
  const [tooltip, setTooltip] = useState<TooltipState>(CLOSED_TOOLTIP)

  const loadInitialData = useCallback(async (): Promise<void> => {
    setIsInitialLoading(true)
    setFeedback(null)

    try {
      const [userData, initialCards] = await getInitialData()
      setCurrentUser(userData)
      setCards(initialCards)
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(
          error,
          'No se pudieron cargar los datos. Inténtalo de nuevo.',
        ),
      })
    } finally {
      setIsInitialLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!initialToken) return

    let ignoreResponse = false

    void checkToken(initialToken)
      .then((user) => {
        if (ignoreResponse) return
        setAuthEmail(user.email)
        setLoggedIn(true)
        void loadInitialData()
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
      })
      .finally(() => {
        if (!ignoreResponse) setIsAuthChecking(false)
      })

    return () => {
      ignoreResponse = true
    }
  }, [initialToken, loadInitialData])

  const handleOpenPopup = useCallback((popupConfig: PopupConfig): void => {
    setPopup(popupConfig)
  }, [])

  const handleClosePopup = useCallback((): void => {
    setPopup(null)
  }, [])

  const handleCloseTooltip = useCallback((): void => {
    setTooltip(CLOSED_TOOLTIP)
  }, [])

  const handleRegister = async (credentials: Credentials): Promise<void> => {
    try {
      await register(credentials)
      setTooltip({
        isOpen: true,
        isSuccess: true,
        message: '¡Correcto! Ya estás registrado.',
      })
      navigate('/signin', { replace: true })
    } catch {
      setTooltip({
        isOpen: true,
        isSuccess: false,
        message: 'Uy, algo salió mal. Por favor, inténtalo de nuevo.',
      })
    }
  }

  const handleLogin = async (credentials: Credentials): Promise<void> => {
    try {
      const token = await authorize(credentials)
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      setAuthEmail(credentials.email)
      setLoggedIn(true)
      void loadInitialData()
      navigate('/', { replace: true })
    } catch {
      setTooltip({
        isOpen: true,
        isSuccess: false,
        message: 'Uy, algo salió mal. Por favor, inténtalo de nuevo.',
      })
    }
  }

  const handleSignOut = (): void => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setLoggedIn(false)
    setAuthEmail('')
    setCurrentUser(null)
    setCards([])
    setPopup(null)
    setFeedback(null)
    navigate('/signin', { replace: true })
  }

  const handleCardLike = async (card: CardData): Promise<void> => {
    try {
      const newCard = await (card.isLiked
        ? api.removeLike(card._id)
        : api.addLike(card._id))

      setCards((state) =>
        state.map((currentCard) =>
          currentCard._id === card._id ? newCard : currentCard,
        ),
      )
      setFeedback({ type: 'success', message: 'Me gusta actualizado.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'No se pudo actualizar Me gusta.'),
      })
      throw error
    }
  }

  const handleCardDelete = async (card: CardData): Promise<void> => {
    try {
      await api.deleteCard(card._id)
      setCards((state) =>
        state.filter((currentCard) => currentCard._id !== card._id),
      )
      setPopup(null)
      setFeedback({ type: 'success', message: 'Tarjeta eliminada.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'No se pudo eliminar la tarjeta.'),
      })
      throw error
    }
  }

  const handleUpdateUser = async (userData: UserFormData): Promise<void> => {
    try {
      const updatedUser = await api.updateUserInfo(userData)
      setCurrentUser(updatedUser)
      setPopup(null)
      setFeedback({ type: 'success', message: 'Perfil actualizado.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'No se pudo actualizar el perfil.'),
      })
      throw error
    }
  }

  const handleUpdateAvatar = async (
    avatarData: AvatarFormData,
  ): Promise<void> => {
    try {
      const updatedUser = await api.updateAvatar(avatarData)
      setCurrentUser(updatedUser)
      setPopup(null)
      setFeedback({ type: 'success', message: 'Avatar actualizado.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'No se pudo actualizar el avatar.'),
      })
      throw error
    }
  }

  const handleAddPlaceSubmit = async (
    cardData: CardFormData,
  ): Promise<void> => {
    try {
      const newCard = await api.addCard(cardData)
      setCards((state) => [newCard, ...state])
      setPopup(null)
      setFeedback({ type: 'success', message: 'Tarjeta creada.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'No se pudo crear la tarjeta.'),
      })
      throw error
    }
  }

  if (isAuthChecking) {
    return (
      <div className="page__content">
        <p className="app-loading app-loading_type_auth" role="status">
          Comprobando sesión…
        </p>
      </div>
    )
  }

  return (
    <CurrentUserContext.Provider
      value={{
        currentUser,
        handleUpdateUser,
        handleUpdateAvatar,
        handleAddPlaceSubmit,
      }}
    >
      <div className="page__content">
        <Header loggedIn={loggedIn} email={authEmail} onSignOut={handleSignOut} />
        {feedback && loggedIn && (
          <div
            className={`app-feedback app-feedback_type_${feedback.type}`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            <span>{feedback.message}</span>
            {feedback.type === 'error' && currentUser === null && (
              <button
                className="app-feedback__retry"
                disabled={isInitialLoading}
                type="button"
                onClick={() => void loadInitialData()}
              >
                Reintentar
              </button>
            )}
            <button
              aria-label="Cerrar aviso"
              className="app-feedback__close"
              type="button"
              onClick={() => setFeedback(null)}
            >
              ×
            </button>
          </div>
        )}
        <Routes>
          <Route
            path="/signup"
            element={
              loggedIn ? (
                <Navigate to="/" replace />
              ) : (
                <Register onRegister={handleRegister} />
              )
            }
          />
          <Route
            path="/signin"
            element={
              loggedIn ? (
                <Navigate to="/" replace />
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute loggedIn={loggedIn}>
                {isInitialLoading ? (
                  <p className="app-loading" role="status">
                    Cargando perfil y tarjetas…
                  </p>
                ) : (
                  <>
                    <Main
                      cards={cards}
                      handleCardDelete={handleCardDelete}
                      handleCardLike={handleCardLike}
                      handleOpenPopup={handleOpenPopup}
                      handleClosePopup={handleClosePopup}
                      popup={popup}
                    />
                    <Footer />
                  </>
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={<Navigate to={loggedIn ? '/' : '/signin'} replace />}
          />
        </Routes>
      </div>
      <InfoTooltip
        isOpen={tooltip.isOpen}
        isSuccess={tooltip.isSuccess}
        message={tooltip.message}
        onClose={handleCloseTooltip}
      />
    </CurrentUserContext.Provider>
  )
}

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
