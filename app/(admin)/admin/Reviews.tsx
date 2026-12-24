"use client";

import { useEffect, useState } from "react";
import { Check, Star, X } from "lucide-react";
import {
  Badge,
  Heading,
  Pager,
  SearchBox,
  Tabs,
  useData,
  useSave,
} from "./common";

type ReviewStatus = "pending" | "approved" | "rejected";
type ReviewRow = {
  id: string;
  template_id: string;
  template_title: string;
  review: string;
  stars: number;
  status: ReviewStatus;
  show_profile: boolean;
  created_at: string;
  customer_name: string;
};
type ReviewPage = { rows: ReviewRow[]; total: number };

const limit = 8;
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function Reviews() {
  const [filter, setFilter] = useState("pending");
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(term);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [term]);

  const params = new URLSearchParams({
    filter: filter === "all" ? "" : filter,
    q: query,
    page: String(page),
    limit: String(limit),
  });
  const { data, fallback, refresh } = useData<ReviewPage>(
    "reviews?" + params.toString(),
  );
  const { busy, save } = useSave();

  function moderate(id: string, status: Exclude<ReviewStatus, "pending">) {
    void save(
      "reviews",
      { id, status },
      refresh,
      `Review ${status}.`,
    );
  }

  return (
    <>
      <Heading
        title="Review moderation"
        sub="Approve customer reviews before they appear publicly."
      />
      <div className="tabs">
        <Tabs
          labels={["Pending", "Approved", "Rejected", "All"]}
          active={filter[0].toUpperCase() + filter.slice(1)}
          onChange={(value) => {
            setFilter(value.toLowerCase());
            setPage(1);
          }}
        />
      </div>
      <div className="tools">
        <SearchBox
          value={term}
          set={setTerm}
          hint="Search reviews or templates…"
        />
      </div>
      {!data ? (
        fallback
      ) : data.rows.length ? (
        <>
          <div className="grid grid-cols-2 gap-[var(--gap)] max-[800px]:grid-cols-1">
            {data.rows.map((review) => (
              <article
                className="flex min-w-0 flex-col gap-[.9em] rounded-[18px] border border-(--line) bg-white p-[clamp(16px,1.6vw,28px)]"
                key={review.id}
              >
                <header className="flex items-start justify-between gap-[.8em]">
                  <div>
                    <h2 className="text-[clamp(18px,1.5vw,25px)] font-[550]!">
                      {review.template_title}
                    </h2>
                    <p className="mt-[.35em] text-[.88em] text-(--muted)">
                      By {review.customer_name} ·{" "}
                      {dateFormat.format(new Date(review.created_at))}
                    </p>
                  </div>
                  <Badge
                    value={
                      review.status[0].toUpperCase() + review.status.slice(1)
                    }
                  />
                </header>
                <div
                  className="flex gap-[.2em] text-[#d78a18]"
                  aria-label={`${review.stars} out of 5 stars`}
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      aria-hidden
                      className={`size-[1.15em] ${index < review.stars ? "fill-current" : ""}`}
                    />
                  ))}
                </div>
                <p className="min-h-[5em] wrap-anywhere whitespace-pre-wrap rounded-xl border border-[#f8e6ef] bg-[#fff8fb] p-4">
                  {review.review}
                </p>
                <p className="text-[.88em] text-(--muted)">
                  {review.show_profile
                    ? "Customer agreed to show their profile if published."
                    : "Customer profile will be hidden if published."}
                </p>
                <div className="mt-auto flex flex-wrap gap-[.65em]">
                  <button
                    type="button"
                    className="btn primary"
                    disabled={busy || review.status === "approved"}
                    onClick={() => moderate(review.id, "approved")}
                  >
                    <Check />
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || review.status === "rejected"}
                    onClick={() => moderate(review.id, "rejected")}
                  >
                    <X />
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
          <Pager
            page={page}
            total={data.total}
            limit={limit}
            label="reviews"
            set={setPage}
          />
        </>
      ) : (
        <div className="rounded-[18px] border border-(--line) bg-white/80 px-4 py-10 text-center text-(--muted)">
          {query
            ? "No reviews match your search."
            : filter === "pending"
              ? "No reviews are waiting for moderation."
              : `No ${filter === "all" ? "" : filter + " "}reviews yet.`}
        </div>
      )}
    </>
  );
}
