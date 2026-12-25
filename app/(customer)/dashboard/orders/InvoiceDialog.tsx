"use client";

import { Download, ExternalLink, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { lobster } from "@/app/font";
import type { Order, OrderHistory } from "../records";
import { StatusBadge } from "../_components/StatusBadge";
import { formatAmount, invoiceAmount, type PaymentDetails } from "./invoice";

const action =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-2 py-2 text-sm font-semibold max-[390px]:gap-1 max-[390px]:text-xs [&_svg]:size-[1.18em]";

type Props = {
  order: Order;
  buyer: OrderHistory["buyer"];
  payment: PaymentDetails;
  retry: () => void;
  close: () => void;
};

export default function InvoiceDialog({
  order,
  buyer,
  payment,
  retry,
  close,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const invoice = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loading = payment === "loading";
  const method = typeof payment === "object" ? payment.method : null;
  const amount = invoiceAmount(order.amount, payment);
  const total = amount === null ? (loading ? "…" : "—") : formatAmount(amount);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function download() {
    // Keep html2canvas and jsPDF out of the OpenNext server bundle.
    if (typeof window === "undefined") return;
    if (!invoice.current || amount === null || downloading) return;
    setFailed(false);
    setDownloading(true);
    try {
      const { downloadInvoice } = await import("./downloadInvoice");
      await downloadInvoice(invoice.current, order.reference);
    } catch {
      setFailed(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      data-expanded="true"
      aria-labelledby="invoice-heading"
      aria-describedby="invoice-reference"
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[94dvh] w-[min(96vw,550px)] max-w-none overflow-y-auto overscroll-contain rounded-[18px] border border-[#efdce3] bg-[#fffbfc]/70 p-0 text-base leading-[1.32] text-[#310810] shadow-[0_18px_80px_#590b2930] backdrop:bg-[#3d12275c] backdrop:backdrop-blur-[3px]"
    >
      <div className="px-4 pt-4 pb-7 max-[480px]:px-2.5 max-[480px]:pt-3 max-[480px]:pb-5">
        <header className="mb-4 flex items-start justify-between px-2 max-[480px]:mb-3">
          <div>
            <h2
              id="invoice-heading"
              className="text-2xl font-bold tracking-tight"
            >
              Invoice
            </h2>
            <p id="invoice-reference" className="wrap-anywhere text-[#392a30]">
              Ref: {order.reference}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close invoice"
            onClick={() => dialog.current?.close()}
            className="-mt-1 -mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-[#ffe9f0]"
          >
            <X size={22} aria-hidden />
          </button>
        </header>
        <div className="rounded-t-2xl drop-shadow-[0_4px_12px_#6b1d3920]">
          <div className="rounded-t-2xl border border-b-0 border-[#f1e5ea] bg-white">
            <div
              ref={invoice}
              className="@container/invoice bg-white rounded-t-2xl p-6 pb-0 text-sm leading-[1.32] text-[#310810] max-[480px]:p-4 max-[480px]:pb-0"
            >
              <div className="flex items-center justify-between border-b border-[#eddfe4] pb-4">
                <div
                  className={`flex items-center gap-1 text-[34px] leading-none text-[#c21e57] ${lobster.className}`}
                >
                  <Image
                    src="/updated-logos/affinote-logo-transparent.svg"
                    width={50}
                    height={50}
                    alt=""
                    loading="eager"
                    unoptimized
                  />
                  Affinote
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <p className="text-[19px] font-bold">Invoice</p>
                  <StatusBadge status="Paid" />
                </div>
              </div>
              <div className="grid gap-4 border-b border-[#eddfe4] py-4 max-[480px]:py-3 text-[13px] @max-[400px]/invoice:gap-3 @min-[350px]/invoice:grid-cols-[.82fr_1.4fr]">
                <div className="min-w-0 wrap-anywhere @min-[350px]/invoice:border-r @min-[350px]/invoice:border-[#eddfe4] @min-[350px]/invoice:pr-3">
                  <h3 className="mb-1 font-bold">Billed To</h3>
                  {buyer.name && (
                    <p className="text-sm font-semibold">{buyer.name}</p>
                  )}
                  <p className="text-[#372931]">{buyer.email}</p>
                </div>
                <div className="min-w-0">
                  <h3 className="mb-1.5 font-bold">Order Details</h3>
                  <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-[12px] text-[#322129] @min-[350px]/invoice:@max-[400px]/invoice:text-[11px] [&_dd]:text-right [&_dd]:font-medium [&_dd]:wrap-anywhere">
                    <dt>Order ID</dt>
                    <dd>{order.reference}</dd>
                    <dt>Order Date</dt>
                    <dd>
                      {order.displayDate}
                      {order.displayTime && `, ${order.displayTime}`}
                    </dd>
                    <dt>Payment ID</dt>
                    <dd>{order.paymentId}</dd>
                    <dt>Payment Method</dt>
                    <dd>Razorpay{method && ` (${method})`}</dd>
                  </dl>
                </div>
              </div>
              <div className="border-b border-[#eddfe4] py-4 max-[480px]:py-3">
                <h3 className="mb-2.5 text-[13px] font-bold">Item(s)</h3>
                <div className="flex items-center gap-3">
                  <Image
                    unoptimized
                    loading="eager"
                    src={order.image}
                    width={76}
                    height={56}
                    alt=""
                    className="h-14 w-[76px] shrink-0 rounded-lg object-cover max-[390px]:h-11 max-[390px]:w-14"
                  />
                  <div className="min-w-0 flex-1 wrap-anywhere">
                    <p className="font-bold">{order.title}</p>
                    <p className="mt-1 text-[13px] text-[#53414a]">
                      Animated Love Template
                    </p>
                  </div>
                  <span className="text-base font-bold">{total}</span>
                </div>
              </div>
              <dl className="pt-3.5 font-medium">
                <div className="flex items-center justify-between">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold">{total}</dd>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <dt>Discount</dt>
                  <dd>–</dd>
                </div>
                <div className="-mx-0.5 mt-2.5 flex items-center justify-between rounded-xl bg-[#fde9f0] px-3 py-2 text-lg font-bold text-[#970d3a]">
                  <dt>Total Paid</dt>
                  <dd>{total}</dd>
                </div>
              </dl>
            </div>
            {amount === null && !loading && (
              <p role="status" className="mx-5 mt-4 text-center text-sm">
                We couldn’t verify the amount paid.{" "}
                <button
                  type="button"
                  onClick={retry}
                  className="cursor-pointer font-semibold text-(--accent) underline"
                >
                  Try again
                </button>
              </p>
            )}
            <div className="flex gap-4 px-6 pt-6 pb-7 max-[480px]:gap-2 max-[480px]:px-4 max-[480px]:pt-4 max-[480px]:pb-5">
              <button
                type="button"
                disabled={loading || amount === null || downloading}
                onClick={download}
                className={`${action} cursor-pointer border-[#efaac4] text-[#6e1030] hover:bg-[#fff2f6] disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {downloading || loading ? (
                  <LoaderCircle aria-hidden className="animate-spin" />
                ) : (
                  <Download aria-hidden />
                )}
                {downloading ? "Preparing…" : "Download PDF"}
              </button>
              <a
                href={order.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${action} border-[#ab194b] bg-[#b52c5b] text-white hover:bg-[#9e1545]`}
              >
                <ExternalLink aria-hidden /> Open My Gift
              </a>
            </div>
            {failed && (
              <p
                role="alert"
                className="px-5 pb-4 text-center text-sm text-(--accent)"
              >
                Couldn’t download the PDF. Please try again.
              </p>
            )}
          </div>
          <div
            aria-hidden
            className="h-2 bg-[radial-gradient(circle_at_50%_100%,transparent_6px,white_6.7px)] bg-size-[21px_100%]"
          />
        </div>
      </div>
    </dialog>
  );
}
