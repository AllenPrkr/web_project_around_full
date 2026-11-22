import { Navigate } from 'react-router-dom'

type ProtectedRouteProps = {
  loggedIn: boolean
  children: React.ReactNode
}

export default function ProtectedRoute({
  loggedIn,
  children,
}: ProtectedRouteProps): React.JSX.Element {
  return loggedIn ? <>{children}</> : <Navigate to="/signin" replace />
}
