import { useState } from "react";
import { Star } from "lucide-react";
import api from "../services/api";

interface ReviewFormProps {
  bookingId: string;
  onSubmitted: () => void;
}

function ReviewForm({ bookingId, onSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await api.post("/reviews", {
        bookingId,
        rating,
        comment: comment.trim() || undefined
      });

      setSuccess(true);
      onSubmitted();
    } catch (err: unknown) {
      const responseMessage =
        typeof err === "object" && err !== null && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(responseMessage || "Unable to submit review.");
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4 text-sm font-medium text-green-700">
        Thank you! Your review has been submitted.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
    >
      <h3 className="font-semibold text-slate-800">
        Rate your experience
      </h3>

      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`Rate ${value} stars`}
          >
            <Star
              size={26}
              className={
                value <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              }
            />
          </button>
        ))}

        <span className="ml-2 text-sm text-slate-500">
          {rating}/5
        </span>
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="Share your experience..."
        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-blue-500"
      />

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}

export default ReviewForm;