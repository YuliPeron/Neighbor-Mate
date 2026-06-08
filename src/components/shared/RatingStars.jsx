import { Star } from "lucide-react";

export default function RatingStars({ rating, size = 16, interactive = false, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={`${
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted"
          } ${interactive ? "cursor-pointer hover:text-amber-400 transition-colors" : ""}`}
          onClick={interactive ? () => onChange?.(star) : undefined}
        />
      ))}
    </div>
  );
}