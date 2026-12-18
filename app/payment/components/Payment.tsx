"use client";

import ButtonLoder from "@/components/ui/ButtonLoder";
import Navbar from "@/components/ui/Navbar";
import { Templates } from "@/data/template";
import { useSearchParams, useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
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

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const instanceID = searchParams.get("instance");
  const templateId = searchParams.get("template_id");
  const [loading, setLoading] = useState(false);
  const [razorpayScriptLoader, setRSLoader] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  const selectedTemplate = Templates.find(
    (template) => template.id === templateId,
  );
  const templateName =
    selectedTemplate?.title ??
    templateId?.replaceAll("-", " ") ??
    "Selected template";

  useEffect(() => {
    let cancelled = false;
    setPrice(null);
    setPriceError(null);

    const getPriceFromDb = async () => {
      try {
        const res = await fetch("/api/get-price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template_id: templateId }),
        });
        const data = await res.json();

        if (!res.ok || typeof data.price !== "number") {
          throw new Error(data.error ?? "Unable to load the template price.");
        }

        if (!cancelled) {
          setPrice(data.price);
          setPriceError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setPriceError(
            error instanceof Error
              ? error.message
              : "Unable to load the template price.",
          );
        }
      }
    };

    void getPriceFromDb();
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  useEffect(() => {
    if (price !== null && price <= 0) router.replace("/");
  }, [price, router]);

  const startPayment = async () => {
    if (!instanceID) {
      toast.error("Missing payment details. Please return to your template.");
      return;
    }

    setLoading(true);

    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instanceID }),
      });
      const order = await orderRes.json();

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
          try {
            const verifyRes = await fetch("/api/razorpay/verify-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                instanceID,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verification = await verifyRes.json();

            if (!verifyRes.ok || verification.success !== true) {
              throw new Error(
                verification.error ?? "Payment verification failed.",
              );
            }

            router.push(`/success?instance=${instanceID}`);
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Payment verification failed.",
            );
            setLoading(false);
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
        onLoad={() => setRSLoader(true)}
        onError={() => toast.error("Payment checkout failed to load. Refresh the page.")}
      />

      <div className="min-h-screen w-full bg-[#fff7f8]">
        <Navbar />
        <Toaster position="top-center" reverseOrder={false} />

        <main className="mx-auto flex w-full max-w-xl flex-col items-center px-3 py-12 text-center">
          <h1 className="mb-4 text-3xl font-bold">Complete your payment</h1>
          <p className="text-gray-600">
            Proceed to get your shareable link
          </p>

          <section className="mt-8 w-full max-w-md rounded-2xl border border-[#f5ccd7] bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Selected template</p>
            <p className="mt-1 text-lg font-semibold">{templateName}</p>
            <div className="mt-5 flex items-center justify-between border-t border-[#f5ccd7] pt-4 text-left">
              <span className="font-medium">Total</span>
              <span className="text-xl font-bold">
                {price === null ? "—" : `₹${price}`}
              </span>
            </div>
          </section>

          <button
            disabled={!razorpayScriptLoader || loading || price === null}
            onClick={startPayment}
            className={`mt-6 cursor-pointer rounded-lg px-6 py-3 text-white transition-all duration-300 disabled:cursor-not-allowed ${
              !razorpayScriptLoader || loading || price === null
                ? "bg-neutral-300"
                : "bg-green-700 hover:bg-green-600"
            }`}
          >
            {!razorpayScriptLoader ? (
              "Loading Razorpay…"
            ) : price === null ? (
              priceError ? "Price unavailable" : "Loading price…"
            ) : loading ? (
              <ButtonLoder />
            ) : (
              `Pay ₹${price}`
            )}
          </button>

          {priceError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {priceError}
            </p>
          )}
          {!razorpayScriptLoader && (
            <p className="mt-6 rounded-2xl border-2 border-dashed border-amber-500 px-4 py-1.5 text-center text-sm font-semibold text-amber-600">
              Payment checkout is taking a while to load. Try refreshing the page.
            </p>
          )}
          {loading && <p className="mt-4">Payment processing…</p>}
        </main>
      </div>
    </>
  );
}
