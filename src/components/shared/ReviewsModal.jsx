import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import RatingStars from "@/components/shared/RatingStars";
import { format } from "date-fns";
import { useLang } from "@/lib/LanguageContext";

export default function ReviewsModal({ open, onClose, reviews = [] }) {
  const { t } = useLang();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading">{t.reviews} ({reviews.length})</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {reviews.map((review) => (
            <div key={review.id} className="border border-border rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <RatingStars rating={review.rating} size={15} />
                {review.created_date && (
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(review.created_date), "MMM d, yyyy")}
                  </span>
                )}
              </div>
              <p className="text-sm text-foreground">
                {review.comment || <span className="text-muted-foreground italic">{t.noCommentLeft}</span>}
              </p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}