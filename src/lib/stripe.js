import Stripe from 'stripe';

/**
 * Server-side Stripe instance.
 * Only use this in API routes / server components.
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

/**
 * Pricing configuration for freemium model.
 * Free: 1 full report per cycle
 * Paid: Unlimited follow-up questions + multi-cycle tracking
 */
export const PLANS = {
  free: {
    name: 'Free',
    reportsPerCycle: 1,
    followUpQuestions: 0,
    multiCycleTracking: false,
  },
  pro: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    reportsPerCycle: Infinity,
    followUpQuestions: Infinity,
    multiCycleTracking: true,
  },
};

export default stripe;
