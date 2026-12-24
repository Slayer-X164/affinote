export type PaymentDetails =
  { amount: number; method: string | null } | "loading" | "error" | "conflict";

export function invoiceAmount(saved: number | null, payment?: PaymentDetails) {
  if (payment === "conflict") return null;
  return typeof payment === "object" ? payment.amount : saved;
}

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatAmount(paise: number) {
  return rupees.format(paise / 100);
}
