import { redirect } from "next/navigation";
import { checkoutPage, type CheckoutPageProps } from "@/lib/checkout/page";
import Payment from "./components/Payment";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Page(props: CheckoutPageProps) {
  const gift = await checkoutPage(props, "payment");
  if (gift.paid) redirect(`/success?instance=${gift.id}`);
  if (!gift.price || gift.price <= 0)
    return <p>This gift is currently unavailable for purchase.</p>;
  return (
    <Payment
      instanceID={gift.id}
      templateId={gift.templateId} title={gift.title}
      amount={gift.price}
    />
  );
}
