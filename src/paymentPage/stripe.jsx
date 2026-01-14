
import { loadStripe } from '@stripe/stripe-js';

const STRIPE_PUBLIC_KEY = 'pk_test_51SmDjLKaRIT6aJ9vxhwelNNoEO5l33JxaMBU6WrT4Hov9JW2qZJEEtS8XVDhl0nyx2qJaEJueKgZDyPZ6O3vRJze00NoXjjwnl';

console.log('🎯 Stripe Key Loaded:', STRIPE_PUBLIC_KEY.substring(0, 20) + '...');

export const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);

