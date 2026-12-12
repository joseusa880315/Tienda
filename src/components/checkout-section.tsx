import { getCurrentUser } from "@/lib/auth";
import { CheckoutForm } from "./checkout-form";

export async function CheckoutSection() {
  const user = await getCurrentUser();
  return <CheckoutForm user={user ? { name: user.name, email: user.email } : null} />;
}
