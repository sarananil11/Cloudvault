import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Mail, ArrowRight, ArrowLeft } from 'lucide-react'
import api from '../utils/api'
import { toast } from 'sonner'

/**
 * ForgotPasswordPage — allows users to request a password reset email
 */
const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) {
      toast.error('Please enter your email')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/auth/forgotpassword', { email })
      if (response.data.success) {
        setSubmitted(true)
        toast.success('Reset email sent! Check your inbox.')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-card border-r border-border flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px]" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative text-center"
        >
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-white mx-auto mb-6">
            <Shield className="w-8 h-8 text-black" />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-3">CloudVault Safe</h2>
          <p className="text-muted text-sm max-w-xs">
            Recovery access to your secure encrypted vault.
          </p>
        </motion.div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Shield className="w-6 h-6 text-black" />
            <span className="font-bold text-white">CloudVault Safe</span>
          </div>

          {!submitted ? (
            <>
              <h1 className="text-2xl font-extrabold text-white mb-1">Forgot Password?</h1>
              <p className="text-sm text-muted mb-8">Enter your email and we'll send you a link to reset your password.</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="label">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Submit */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center py-3 text-base mt-2"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Send Reset Link <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </motion.button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-2xl font-extrabold text-white mb-2">Check your email</h1>
              <p className="text-muted mb-8">
                We've sent a password reset link to <span className="text-white font-medium">{email}</span>.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-primary hover:underline font-medium text-sm"
              >
                Didn't receive the email? Try again
              </button>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-border">
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-muted hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
