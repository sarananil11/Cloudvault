const Razorpay = require('razorpay');
const crypto = require('crypto');
const User = require('../models/User');

/**
 * Payment Controller — handles Razorpay order creation and verification
 */

/**
 * Create a new Razorpay order
 * POST /api/payments/order
 */
exports.createOrder = async (req, res, next) => {
    try {
        const { planId } = req.body;

        // Define plans
        const plans = {
            'pro': { amount: 499, storage: 10 * 1024 * 1024 * 1024 }, // 10GB for ₹499
            'business': { amount: 999, storage: 50 * 1024 * 1024 * 1024 }, // 50GB for ₹999
        };

        const selectedPlan = plans[planId];
        if (!selectedPlan) {
            return res.status(400).json({ message: 'Invalid plan selected' });
        }

        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: selectedPlan.amount * 100, // amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await instance.orders.create(options);

        res.status(200).json({
            success: true,
            order,
            plan: selectedPlan
        });
    } catch (error) {
        console.error('Razorpay Order Error:', error);
        res.status(500).json({ message: 'Could not create order' });
    }
};

/**
 * Verify Razorpay payment signature
 * POST /api/payments/verify
 */
exports.verifyPayment = async (req, res, next) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            planId
        } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest("hex");

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            // Update User Storage Limit
            const plans = {
                'pro': 10 * 1024 * 1024 * 1024,
                'business': 50 * 1024 * 1024 * 1024,
            };

            const user = await User.findById(req.user.id);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            user.storageLimit = plans[planId];
            await user.save();

            res.status(200).json({
                success: true,
                message: "Payment verified and storage updated successfully",
                storageLimit: user.storageLimit
            });
        } else {
            res.status(400).json({
                success: false,
                message: "Invalid signature"
            });
        }
    } catch (error) {
        console.error('Razorpay Verification Error:', error);
        res.status(500).json({ message: 'Verification failed' });
    }
};

/**
 * Cancel subscription — downgrade to free plan
 * POST /api/payments/cancel
 */
exports.cancelSubscription = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Downgrade to free plan (1GB)
        user.storageLimit = 1024 * 1024 * 1024;
        await user.save();

        res.json({
            success: true,
            message: 'Subscription cancelled successfully. You are now on the Free plan.',
            storageLimit: user.storageLimit
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error cancelling subscription' });
    }
};
