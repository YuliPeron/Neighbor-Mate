import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Heart, Users, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;
const DialogOverlay = ({ className, ...props }) => (
  <DialogPrimitive.Overlay
    className={cn("fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className)}
    {...props}
  />
);
const DialogContent = ({ className, children, ...props }) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      className={cn("fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%] duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", className)}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
);
import { motion } from "framer-motion";

export default function AboutModal({ open, onClose }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm w-full rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="bg-gradient-to-b from-primary/10 via-background to-secondary/20 px-6 py-8 flex flex-col items-center text-center gap-5 relative">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={15} />
          </button>

          {/* Logo */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <span className="text-primary-foreground font-heading font-extrabold text-2xl">N</span>
            </div>
            <h2 className="font-heading font-extrabold text-2xl text-foreground">NeighborMate</h2>
          </div>

          {/* Description card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-border shadow-sm px-5 py-4 text-right space-y-3 w-full"
          >
            <p className="text-foreground text-sm leading-relaxed font-medium">
              NeighborMate מחבר בין הורים בתקופת מילואים עם מתנדבים מהשכונה שרוצים לעזור.
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              כאן תוכלו למצוא פעילויות העשרה לילדים – מוזיקה, ספורט, אמנות ועוד – כדי לשמור על שגרה ושמחה גם כשהמצב לא פשוט.
            </p>
          </motion.div>

          {/* Feature icons */}
          <div className="flex justify-center gap-6 w-full">
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center">
                <Heart size={18} className="text-rose-500" />
              </div>
              <span className="text-xs text-muted-foreground">קהילה</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center">
                <Users size={18} className="text-amber-500" />
              </div>
              <span className="text-xs text-muted-foreground">ילדים</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 flex items-center justify-center">
                <Star size={18} className="text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">שגרה</span>
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}