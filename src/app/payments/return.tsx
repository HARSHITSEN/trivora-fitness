import { Redirect } from 'expo-router';

/** Landing route for the payment provider's redirect; the invoice screen refetches on return. */
export default function PaymentReturn() {
  return <Redirect href="/payments" />;
}
