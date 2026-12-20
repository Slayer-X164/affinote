import { checkoutPage, type CheckoutPageProps } from "@/lib/checkout/page";
import Success from "./component/Success";
export default async function SuccessPage(props: CheckoutPageProps) {
  const gift = await checkoutPage(props, "success");
  return <Success key={gift.id} instance={gift.id} initiallyPaid={gift.paid} />;
}
