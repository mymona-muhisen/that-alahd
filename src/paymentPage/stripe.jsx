import { loadStripe } from '@stripe/stripe-js';

const STRIPE_PUBLIC_KEY = 'pk_test_51SpcFf2ZBQZqQY2PiQEHNkPV7TeYe0y4f5QLW5Uxd1WZDCALYf8WAaOGmFgKh4CCJsHrrN5YEswycHJ4hOdC4mav007L8Islmq';

export const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);