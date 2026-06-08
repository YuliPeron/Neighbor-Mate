import { Button } from "@/components/ui/button";
import { Heart, Users, Star, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function WelcomeScreen({ profile, onContinue }) {
  const isVolunteer = profile.role === "volunteer";

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-secondary/30 flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm flex flex-col items-center text-center gap-6"
      >
        {/* Logo / App name */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-primary-foreground font-heading font-extrabold text-3xl">N</span>
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-foreground tracking-tight">NeighborMate</h1>
        </div>

        {/* Warm greeting */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border shadow-sm px-5 py-5 text-right space-y-3"
        >
          <p className="text-foreground text-base leading-relaxed font-medium">
            NeighborMate מחבר בין הורים בתקופת מילואים עם מתנדבים מהשכונה שרוצים לעזור.
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            כאן תוכלו למצוא פעילויות העשרה לילדים – מוזיקה, ספורט, אמנות ועוד – כדי לשמור על שגרה ושמחה גם כשהמצב לא פשוט.
          </p>
        </motion.div>

        {/* Feature icons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="flex justify-center gap-6 py-1"
        >
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-11 h-11 rounded-2xl bg-rose-100 flex items-center justify-center">
              <Heart size={20} className="text-rose-500" />
            </div>
            <span className="text-xs text-muted-foreground">קהילה</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center">
              <Users size={20} className="text-amber-500" />
            </div>
            <span className="text-xs text-muted-foreground">ילדים</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-11 h-11 rounded-2xl bg-primary/15 flex items-center justify-center">
              <Star size={20} className="text-primary" />
            </div>
            <span className="text-xs text-muted-foreground">שגרה</span>
          </div>
        </motion.div>

        {/* CTA button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full"
        >
          <Button
            size="lg"
            className="w-full h-14 text-base font-heading font-semibold rounded-2xl shadow-md shadow-primary/25 gap-2"
            onClick={onContinue}
          >
            <ArrowLeft size={18} />
            {isVolunteer ? "עיין בבקשות פתוחות" : "פרסם בקשה חדשה"}
          </Button>
          <p className="text-xs text-muted-foreground mt-3">
            {isVolunteer ? "גלה משפחות באזורך שצריכות עזרה" : "מצא מתנדב לילדים שלך עכשיו"}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}