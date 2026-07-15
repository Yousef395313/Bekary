import { Link } from "wouter";
import { motion } from "framer-motion";
import { XCircle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

export default function PaymentFailure() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-md w-full text-center"
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
          className="flex justify-center mb-8"
        >
          <div className="w-28 h-28 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
            <XCircle className="w-16 h-16 text-red-500" strokeWidth={1.5} />
          </div>
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <h1 className="font-serif text-4xl font-bold text-foreground mb-3">
            {t("payment.failure.title")}
          </h1>
          <p className="text-xl text-destructive font-medium mb-4">
            {t("payment.failure.subtitle")}
          </p>
          <p className="text-muted-foreground leading-relaxed mb-10">
            {t("payment.failure.message")}
          </p>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Button size="lg" className="rounded-xl px-8 gap-2" asChild>
            <Link href="/cart">
              <RotateCcw className="w-4 h-4" />
              {t("payment.failure.tryAgain")}
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="rounded-xl px-8 gap-2" asChild>
            <Link href="/">
              <Home className="w-4 h-4" />
              {t("payment.failure.backToHome")}
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
