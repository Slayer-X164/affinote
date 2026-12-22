"use client";

import ButtonLoder from "@/components/ui/ButtonLoder";
import { Templates } from "@/data/template";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  handler: (response: RazorpayPaymentResponse) => Promise<void>;
  modal: { ondismiss: () => void };
};

type RazorpayCheckout = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: { error?: { description?: string } }) => void,
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

export default function PaymentPage({
  instanceID,
  templateId,title,
  amount,
}: {
  instanceID: string;
  templateId: string; title:string|null;
  amount: number;
}) {
  const router = useRouter();
  function reauthenticate(target: "payment" | "success") {
    window.location.assign(
      "/api/auth/google?returnTo=" +
        encodeURIComponent(`/${target}?instance=${instanceID}`),
    );
  }
  const [loading, setLoading] = useState(false);
  const [razorpayScriptLoader, setRSLoader] = useState(false);
  const [price, setPrice] = useState(amount / 100);
  const [priceError, setPriceError] = useState<string | null>(null);

  const selectedTemplate = Templates.find(
    (template) => template.id === templateId,
  );
  const templateName =
    title??selectedTemplate?.title ??
    templateId?.replaceAll("-", " ") ??
    "Selected template";

  const startPayment = async () => {
    if (loading) return;
    setPriceError(null);
    setLoading(true);

    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instanceID, amount: Math.round(price * 100) }),
      });
      if (orderRes.status === 401) return reauthenticate("payment");
      const order = await orderRes.json();
      if (order.paid || order.pending)
        return router.replace(`/success?instance=${instanceID}`);
      if (order.priceChanged) {
        setPrice(order.amount / 100);
        setPriceError(
          "The price has changed. Review the new total and press Pay again to confirm.",
        );
        setLoading(false);
        return;
      }

      if (!orderRes.ok || typeof order.id !== "string") {
        throw new Error(order.error ?? "Unable to create a payment order.");
      }

      const Razorpay = window.Razorpay;
      if (!Razorpay) {
        throw new Error("Payment checkout is not available. Please refresh.");
      }

      let verificationStarted = false;
      const checkout = new Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        name: "Affinote",
        description: `Purchased template: ${templateName}`,
        modal: {
          ondismiss: () => {
            if (!verificationStarted) setLoading(false);
          },
        },
        handler: async (response) => {
          verificationStarted = true;
          let leavingForLogin = false;
          try {
            const verifyRes = await fetch("/api/razorpay/verify-order", {
              signal: AbortSignal.timeout(15000),
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                instanceID,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (verifyRes.status === 401) {
              leavingForLogin = true;
              reauthenticate("success");
            }
          } catch {
            toast("Checking payment status…");
          } finally {
            // After a provider callback, let the status screen reconcile
            // pending confirmations and network failures. Never prompt a second payment.
            if (!leavingForLogin)
              router.replace(`/success?instance=${instanceID}`);
          }
        },
      });

      checkout.on("payment.failed", (response) => {
        toast.error(
          response.error?.description ?? "Payment failed. Please try again.",
        );
        setLoading(false);
      });
      checkout.open();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
      setLoading(false);
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setRSLoader(true)}
        onError={() =>
          toast.error("Payment checkout failed to load. Refresh the page.")
        }
      />

      <Toaster position="top-center" reverseOrder={false} />
      <section className="rounded-[30px]  bg-white p-2 shadow-[0_24px_70px_rgba(112,31,62,0.13)]">
        <div className="rounded-[24px] bg-[linear-gradient(145deg,#fff0f5_0%,#fff8ef_100%)] p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#9e3155] shadow-sm">
              <LockKeyhole size={14} aria-hidden /> Secure checkout
            </span>
            <ShieldCheck
              size={22}
              className="text-[#b63562]"
              aria-label="Secure payment"
            />
          </div>
          <div className="mt-8 rounded-2xl border-2 border-black/20 border-dashed bg-white/75 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a87a88]">
              Your selected gift
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#350611]">
              {templateName}
            </p>
            <div className="mt-6 flex items-end justify-between border-t border-[#f2d9e1] pt-5">
              <span className="font-semibold text-[#684f5b]">Total</span>
              <span className="text-4xl font-extrabold tracking-[-0.05em] text-[#350611]">
                ₹{price}
              </span>
            </div>
          </div>

          <button
            disabled={!razorpayScriptLoader || loading}
            onClick={startPayment}
            className={`mt-5 flex min-h-14 w-full cursor-pointer items-center justify-center rounded-2xl px-6 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(182,53,98,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(182,53,98,0.3)] disabled:cursor-not-allowed disabled:shadow-none ${
              !razorpayScriptLoader || loading
                ? "bg-[#d7c3ca]"
                : "bg-[linear-gradient(110deg,#c72763,#a51148)]"
            }`}
          >
            {!razorpayScriptLoader ? (
              "Loading secure checkout…"
            ) : loading ? (
              <ButtonLoder />
            ) : (
              <span className="flex items-center gap-2 font-medium">
                Pay ₹{price}{" "}
              </span>
            )}
          </button>
          <p className="mt-4 text-center text-xs font-medium text-[#8e6b77]">
            You&apos;ll be redirected to Razorpay&apos;s secure payment window.
          </p>
        </div>
      </section>

      {priceError && (
        <p
          role="alert"
          className="lg:col-span-2 -mt-2 text-center text-sm font-semibold text-red-700"
        >
          {priceError}
        </p>
      )}
      {!razorpayScriptLoader && (
        <p className="lg:col-span-2 -mt-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-700">
          Payment checkout is taking a while to load. Try refreshing the page.
        </p>
      )}
      {loading && (
        <p className="lg:col-span-2 -mt-2 text-center text-sm font-semibold text-[#8e6b77]">
          Payment processing…
        </p>
      )}
    </>
  );
}
