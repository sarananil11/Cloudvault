import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Upload, FolderOpen, Lock, Zap, Globe,
  ArrowRight, CheckCircle, Star, LayoutDashboard, HardDrive
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: Lock, title: 'End-to-End Secure', desc: 'JWT auth, bcrypt hashing, and rate limiting protect your data.' },
  { icon: Upload, title: 'Drag & Drop Upload', desc: 'Upload multiple files instantly with real-time progress tracking.' },
  { icon: FolderOpen, title: 'Smart Organisation', desc: 'Create folders, move files, and navigate with breadcrumbs.' },
  { icon: Zap, title: 'Lightning Fast', desc: 'Files served via Cloudinary CDN for global low latency.' },
  { icon: Globe, title: 'Access Anywhere', desc: 'Your files are always available from any device, anywhere.' },
  { icon: Star, title: 'Favourites & Search', desc: 'Mark files and search instantly across your entire vault.' },
]

const stats = [
  { value: '99.9%', label: 'Uptime' },
  { value: '50MB', label: 'Max file size' },
  { value: '1 GB', label: 'Free storage' },
  { value: '256-bit', label: 'Security' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

/**
 * Landing Page — marketing page for unauthenticated users
 */
const LandingPage = () => {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-background text-white overflow-hidden">
      {/* ─── Nav ───────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-16 h-16 bg-background/80 backdrop-blur-md border-b border-border">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-white">
            <Shield className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-white">CloudVault <span className="text-white">Safe</span></span>
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
              </motion.button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted hover:text-white transition-colors px-3 py-2">
                Log in
              </Link>
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary text-sm px-4 py-2"
                >
                  Get Started Free
                </motion.button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ─── Hero ──────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6 lg:px-16 relative">
        {/* Background glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/10 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto relative"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-xs font-semibold px-4 py-1.5 rounded-full mb-6"
          >
            <Shield className="w-3 h-3" />
            Secure · Private · Fast
          </motion.div>

          <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight mb-6">
            Your files,{' '}
            <span className="bg-gradient-to-r from-white to-white-light bg-clip-text text-transparent">
              vault-safe
            </span>{' '}
            in the cloud.
          </h1>

          <p className="text-lg text-muted max-w-xl mx-auto mb-10 leading-relaxed">
            CloudVault Safe gives you 1 GB of free encrypted storage. Upload, organise, and access your files from anywhere — with military-grade security baked in.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link to="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(99,102,241,0.3)' }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary px-8 py-3 text-base flex items-center gap-2"
                >
                  Open Your Vault <LayoutDashboard className="w-5 h-5" />
                </motion.button>
              </Link>
            ) : (
              <>
                <Link to="/signup">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(99,102,241,0.3)' }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary px-6 py-3 text-base"
                  >
                    Start for Free <ArrowRight className="w-5 h-5" />
                  </motion.button>
                </Link>
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary px-6 py-3 text-base"
                  >
                    Log In
                  </motion.button>
                </Link>
              </>
            )}
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-16 max-w-4xl mx-auto"
        >
          <div className="relative bg-card border border-border rounded-2xl p-6 shadow-glow">
            <div className="flex gap-2 mb-5">
              <div className="w-3 h-3 rounded-full bg-danger" />
              <div className="w-3 h-3 rounded-full bg-warning" />
              <div className="w-3 h-3 rounded-full bg-success" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {['report.pdf', 'photo.jpg', 'archive.zip'].map((name, i) => (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="bg-background border border-border rounded-xl p-3 text-center"
                >
                  <div className="text-2xl mb-2">
                    {['📄', '🖼️', '🎵', '📦'][i]}
                  </div>
                  <p className="text-xs text-muted truncate">{name}</p>
                </motion.div>
              ))}
            </div>
            {/* Fake upload progress */}
            <div className="bg-background rounded-xl p-3 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                  <Upload className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-white mb-1">Uploading document.pdf…</p>
                  <div className="h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '78%' }}
                      transition={{ delay: 0.8, duration: 1.5, ease: 'easeOut' }}
                      className="h-full bg-white rounded-full"
                    />
                  </div>
                </div>
                <span className="text-xs text-white font-medium">78%</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ─── Stats ─────────────────────────────────────────────────────────── */}
      <section className="py-12 px-6 lg:px-16 border-y border-border">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
          {stats.map(({ value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <p className="text-3xl font-extrabold text-white mb-1">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Features ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">
            Everything you need to manage your files
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Built for individuals who take their privacy seriously.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto"
        >
          {features.map(({ icon: Icon, title, desc }) => (
            <motion.div
              key={title}
              variants={itemVariants}
              whileHover={{ y: -4, borderColor: 'rgba(99,102,241,0.4)' }}
              className="card transition-all duration-200"
            >
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
              <p className="text-xs text-muted leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── Pricing Teaser ─────────────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-16 border-t border-border bg-white/[0.02]">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-extrabold text-white mb-4">Simple, transparent pricing</h2>
          <p className="text-muted">Choose the plan that fits your storage needs.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            { name: 'Free', price: '0', storage: '1 GB', feat: 'Basic vault' },
            { name: 'Pro', price: '499', storage: '10 GB', feat: 'Advanced security', best: true },
            { name: 'Business', price: '999', storage: '50 GB', feat: 'Team collaboration' },
          ].map((p) => (
            <div key={p.name} className={`p-6 rounded-2xl border ${p.best ? 'border-card bg-white/5' : 'border-border bg-card'} flex flex-col`}>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">{p.name}</p>
              <h3 className="text-2xl font-bold text-white mb-4">₹{p.price}<span className="text-sm font-normal text-muted">/yr</span></h3>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <HardDrive className="w-4 h-4 text-white" />
                </div>
                <p className="font-bold text-white">{p.storage}</p>
              </div>
              <ul className="space-y-2 mb-8 flex-1">
                <li className="flex items-center gap-2 text-xs text-muted"><div className="w-1 h-1 rounded-full bg-white/40" /> {p.feat}</li>
                <li className="flex items-center gap-2 text-xs text-muted"><div className="w-1 h-1 rounded-full bg-white/40" /> 256-bit encryption</li>
              </ul>
              <Link to="/signup">
                <button className={`w-full py-2 rounded-lg text-xs font-bold transition-all ${p.best ? 'bg-white text-black' : 'bg-white/5 text-white border border-white/10'}`}>
                  Get Started
                </button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 lg:px-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center bg-white/5 border border-white/20 rounded-3xl p-12 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
          <Shield className="w-10 h-10 text-white mx-auto mb-4" />
          <h2 className="text-3xl font-extrabold text-white mb-3">Start storing securely today</h2>
          <p className="text-muted mb-8 text-sm">
            Free forever. No credit card required. 1 GB of encrypted cloud storage.
          </p>
          {user ? (
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary px-10 py-4 text-base flex items-center gap-2 mx-auto"
              >
                Go to Your Dashboard <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          ) : (
            <>
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary px-8 py-3 text-base flex items-center gap-2 mx-auto"
                >
                  Create Free Account <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <p className="mt-4 text-xs text-muted">
                Already have an account?{' '}
                <Link to="/login" className="text-white hover:underline">Log in</Link>
              </p>
            </>
          )}
        </motion.div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-8 px-6 lg:px-16">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-black" />
            <span className="text-sm font-medium text-white">CloudVault Safe</span>
          </div>
          <p className="text-xs text-muted">© {new Date().getFullYear()} CloudVault Safe. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
