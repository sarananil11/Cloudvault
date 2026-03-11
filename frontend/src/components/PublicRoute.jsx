import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * PublicRoute — redirects authenticated users away from public-only pages (like login/signup)
 */
const PublicRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth()

    // Show loading spinner while session is being restored
    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    // If user is already logged in, redirect them to the dashboard
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />
    }

    return children
}

export default PublicRoute
