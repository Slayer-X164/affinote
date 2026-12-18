"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

export default function PaidCustomer() {
  const [count, setCount] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/paid-users", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (Number.isInteger(data?.count)) setCount(data.count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="mx-auto flex min-h-[38px] w-fit items-center justify-center gap-2.5 rounded-full border border-[#f3bfd0] bg-[#fbecef] px-[18px] py-[5px] font-[650] tracking-[-.02em] text-[#981638] shadow-[inset_0_0_0_2px_#fff6f7] max-[701px]:min-h-8 max-[701px]:gap-[7px] max-[701px]:px-3 max-[701px]:py-1 max-[701px]:text-[13px] max-[701px]:[&>svg]:w-4">
      <Users size={20} aria-hidden />
      <span>{count?.toLocaleString("en-IN")} Happy Paid Customers</span>
    </div>
  );
}
