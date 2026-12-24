"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

type ReviewBoxProps = {
  options: { templateId: string; title: string; reviewed: boolean }[];
};

export default function ReviewBox({ options }: ReviewBoxProps) {
  const router = useRouter();
  const availableOptions = options.filter((option) => !option.reviewed);
  const [templateId, setTemplateId] = useState(
    availableOptions[0]?.templateId ?? options[0]?.templateId ?? "",
  );
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!review.trim()) {
      setError("Please write a review.");
      return;
    }
    if (stars === 0) {
      setError("Please select a star rating.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          stars,
          review,
          showProfile,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to submit.");
      setSubmitted(true);
      setReview("");
      setStars(0);
      setShowProfile(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to submit your review.");
    } finally {
      setBusy(false);
    }
  }

  const giftPicker = (
    <>
      <label className="block text-sm font-semibold" htmlFor="review-gift">
        Gift
      </label>
      <select
        id="review-gift"
        value={templateId}
        onChange={(event) => setTemplateId(event.target.value)}
        disabled={availableOptions.length === 0}
        required
        className="min-h-10 w-full rounded-lg border border-(--edge) bg-white px-3 text-sm disabled:opacity-70"
      >
        {options.map((option) => (
          <option
            key={option.templateId}
            value={option.templateId}
            disabled={option.reviewed}
            className={option.reviewed ? "text-gray-400" : undefined}
          >
            {option.title}
            {option.reviewed ? " — Already reviewed" : ""}
          </option>
        ))}
      </select>
    </>
  );

  return (
    <section
      aria-labelledby="review-box-title"
      className="min-w-0 rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.18em] py-[1em] max-[480px]:px-3"
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fff0d9] text-[#ae6504]">
          <Star aria-hidden className="size-5" />
        </span>
        <div>
          <h2
            id="review-box-title"
            className="text-[1.25em] font-[750] tracking-[-.019em] lg:font-[650]"
          >
            Give a review
          </h2>
          <p className="text-[.88em] text-(--muted)">
            Tell us what you think of your gift.
          </p>
        </div>
      </div>

      {submitted ? (
        <div role="status" className="rounded-xl bg-[#f7f5ef] p-3 text-sm">
          <p className="font-semibold">
            Thanks! Your review is pending moderation.
          </p>
          {availableOptions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setTemplateId(availableOptions[0].templateId);
                setSubmitted(false);
              }}
              className="mt-2 min-h-9 cursor-pointer font-semibold text-(--accent) hover:underline"
            >
              Review another gift
            </button>
          )}
        </div>
      ) : options.length === 0 ? (
        <p className="rounded-xl bg-[#f7f5ef] p-3 text-sm text-(--muted)">
          Your paid gifts will be available to review here.
        </p>
      ) : availableOptions.length === 0 ? (
        <div className="space-y-3">
          {giftPicker}
          <p className="rounded-xl bg-[#f7f5ef] p-3 text-sm text-(--muted)">
            You’ve reviewed all these gifts. Thank you!
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {giftPicker}

          <fieldset>
            <legend className="mb-1 text-sm font-semibold">
              Your rating
            </legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  aria-pressed={stars === rating}
                  aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                  onClick={() => {
                    setStars(rating);
                    setError("");
                  }}
                  className="grid size-9 cursor-pointer place-items-center rounded-md hover:bg-[#fff0d9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
                >
                  <Star
                    aria-hidden
                    className={`size-5 ${rating <= stars ? "fill-[#f0a52b] text-[#ae6504]" : "text-(--muted)"}`}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          <label
            htmlFor="review-text"
            className="block text-sm font-semibold"
          >
            Your review
          </label>
          <textarea
            id="review-text"
            value={review}
            onChange={(event) => {
              setReview(event.target.value);
              setError("");
            }}
            maxLength={1500}
            rows={4}
            placeholder="What did you enjoy about your gift?"
            className="w-full resize-y rounded-lg border border-(--edge) bg-white px-3 py-2 text-sm"
          />
          <label className="flex cursor-pointer items-start gap-2 text-sm text-(--muted)">
            <input
              type="checkbox"
              checked={showProfile}
              onChange={(event) => setShowProfile(event.target.checked)}
              className="mt-0.5 size-4 accent-(--accent)"
            />
            Show my name and profile photo with this review if it is published.
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[2.38em] items-center justify-center gap-[.36em] rounded-[.8em]
      bg-[#b84e6c] px-[1.32em] py-[.5em] font-semibold lg:font-medium tracking-[-.005em] whitespace-nowrap text-white hover:bg-[#a13a59]
      max-[480px]:min-h-8 max-[480px]:px-[.85em] w-full"
          >
            {busy ? "Submitting…" : "Submit review"}
          </button>
          <p className="text-xs text-center text-(--muted)">
            Reviews are checked before they appear publicly.
          </p>
        </form>
      )}
    </section>
  );
}
