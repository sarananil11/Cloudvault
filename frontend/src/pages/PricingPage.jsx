import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Shield, Zap, Star, HardDrive, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { toast } from 'sonner'

const plans = [
    {
        id: 'free',
        name: 'Free',
        price: 0,
        storage: '1 GB',
        features: ['Upload up to 50MB files', 'Basic folder management', 'Email support'],
        color: 'bg-muted',
        buttonText: 'Current Plan',
        disabled: true,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 499,
        storage: '10 GB',
        features: ['Upload up to 500MB files', 'Advanced security', 'Priority support', 'Shareable links'],
        color: 'bg-accent',
        buttonText: 'Upgrade to Pro',
        disabled: false,
        highlight: true,
    },
    {
        id: 'business',
        name: 'Business',
        price: 999,
        storage: '50 GB',
        features: ['Unlimited file size', 'Team collaboration', 'Custom branding', 'Dedicated manager'],
        color: 'bg-success',
        buttonText: 'Get Business',
        disabled: false,
    }
]

/**
 * PricingPage — allow users to upgrade their storage via Razorpay
 */
const PricingPage = () => {
    const { user, setUser } = useAuth()
    const [loading, setLoading] = useState(null)

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script')
            script.src = 'https://checkout.razorpay.com/v1/checkout.js'
            script.onload = () => resolve(true)
            script.onerror = () => resolve(false)
            document.body.appendChild(script)
        })
    }

    const handlePayment = async (plan) => {
        if (user.storageLimit >= (plan.id === 'pro' ? 10 * 1024 * 1024 * 1024 : 50 * 1024 * 1024 * 1024)) {
            toast.info("You already have this plan or better!");
            return;
        }

        setLoading(plan.id)
        const res = await loadRazorpay()

        if (!res) {
            toast.error('Razorpay SDK failed to load. Are you online?')
            setLoading(null)
            return
        }

        try {
            // Create order in backend
            const { data } = await api.post('/payments/order', { planId: plan.id })
            const { order } = data

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Enter the Key ID generated from the Dashboard
                amount: order.amount,
                currency: order.currency,
                name: "CloudVault Safe",
                description: `Upgrade to ${plan.name} Plan`,
                image: "https://skill-shield-six.vercel.app/shield.svg", // Logo
                order_id: order.id,
                handler: async (response) => {
                    try {
                        // Verify payment on backend
                        const verifyRes = await api.post('/payments/verify', {
                            ...response,
                            planId: plan.id
                        })

                        if (verifyRes.data.success) {
                            toast.success(`You are now a  ${plan.name} user`)
                            // Update local user state and persistence
                            const updatedUser = { ...user, storageLimit: verifyRes.data.storageLimit }
                            setUser(updatedUser)
                            localStorage.setItem('cloudvault_user', JSON.stringify(updatedUser))
                        }
                    } catch (err) {
                        toast.error("Payment verification failed. Please contact support.")
                        console.error(err)
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                },
                theme: {
                    color: "#000000",
                },
            }

            const paymentObject = new window.Razorpay(options)
            paymentObject.open()
        } catch (error) {
            console.error(error)
            toast.error('Something went wrong. Please try again.')
        } finally {
            setLoading(null)
        }
    }

    return (
        <div className="p-6 lg:p-10 max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h1 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">Choose Your Plan</h1>
                <p className="text-muted max-w-xl mx-auto">
                    Need more space? Upgrade your CloudVault and get up to 50 GB of secure, lightning-fast storage.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map((plan) => {
                    const planStorage = plan.id === 'pro' ? 10 * 1024 * 1024 * 1024 : plan.id === 'business' ? 50 * 1024 * 1024 * 1024 : 1024 * 1024 * 1024
                    const isActive = user?.storageLimit === planStorage
                    const isDowngrade = user?.storageLimit > planStorage

                    return (
                        <motion.div
                            key={plan.id}
                            whileHover={{ y: -8 }}
                            className={`card relative overflow-hidden flex flex-col ${plan.highlight ? 'border-accent shadow-glow' : ''} ${isActive ? 'ring-2 ring-accent' : ''}`}
                        >
                            {plan.highlight && (
                                <div className="absolute top-0 right-0 bg-accent text-black text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                                    Most Popular
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-extrabold text-white">₹{plan.price}</span>
                                    <span className="text-muted text-sm">/ year</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl mb-6">
                                <HardDrive className={`w-8 h-8 ${plan.id === 'free' ? 'text-muted' : plan.id === 'pro' ? 'text-accent' : 'text-success'}`} />
                                <div>
                                    <p className="text-xs text-muted leading-none mb-1">Total Storage</p>
                                    <p className="text-xl font-bold text-white leading-none">{plan.storage}</p>
                                </div>
                            </div>

                            <ul className="space-y-3 mb-8 flex-1">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm text-muted">
                                        <Check className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => handlePayment(plan)}
                                disabled={plan.disabled || loading === plan.id || isActive || isDowngrade}
                                className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${plan.highlight
                                    ? 'bg-white text-black hover:bg-white-dim'
                                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                {loading === plan.id ? (
                                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {isActive ? 'Current Plan' : isDowngrade ? 'Included' : plan.buttonText}
                                        {!plan.disabled && !isActive && !isDowngrade && <ArrowRight className="w-4 h-4" />}
                                    </>
                                )}
                            </button>
                        </motion.div>
                    )
                })}
            </div>

            <div className="mt-16 p-8 bg-card border border-border rounded-2xl flex flex-col md:flex-row items-center gap-8">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
                    <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h4 className="text-lg font-bold text-white mb-1">Secure Transactions</h4>
                    <p className="text-sm text-muted"> All payments are processed through Razorpay with 256-bit encryption. We never store your card details on our servers.</p>
                </div>
                <div className="flex gap-4 ml-auto shrink-0 grayscale opacity-50">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Paypal" className="h-6" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-8" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
                </div>
            </div>
        </div>
    )
}

export default PricingPage
