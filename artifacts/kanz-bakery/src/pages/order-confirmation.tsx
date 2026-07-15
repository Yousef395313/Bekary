import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, CalendarDays, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function OrderConfirmation() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const orderId = searchParams.get("id");
  const { t } = useTranslation();

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 py-16">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-xl w-full bg-card rounded-3xl shadow-xl overflow-hidden border border-border"
      >
        <div className="bg-primary p-8 text-center text-primary-foreground relative overflow-hidden">
          <div className="absolute -top-10 -end-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-10 -start-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
          >
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </motion.div>
          <h1 className="font-serif text-4xl font-bold mb-2 relative z-10">{t("confirmation.title")}</h1>
          <p className="text-primary-foreground/80 font-medium relative z-10">
            {orderId
              ? t("confirmation.orderNumber", { id: orderId.padStart(4, "0") })
              : t("confirmation.submitted")}
          </p>
        </div>

        <div className="p-8 md:p-10 text-center">
          <h2 className="text-2xl font-serif font-bold text-foreground mb-4">{t("confirmation.whatNext")}</h2>
          
          <div className="space-y-6 text-muted-foreground text-start max-w-md mx-auto mb-10">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
                1
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">{t("confirmation.step1Title")}</h4>
                <p className="text-sm">{t("confirmation.step1Text")}</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">{t("confirmation.step2Title")}</h4>
                <p className="text-sm">{t("confirmation.step2Text")}</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 border border-secondary/20">
                <CalendarDays className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-foreground mb-1">{t("confirmation.step3Title")}</h4>
                <p className="text-sm">{t("confirmation.step3Text")}</p>
              </div>
            </div>
          </div>
          
          <Button size="lg" className="rounded-full px-8" asChild>
            <Link href="/">{t("confirmation.returnHome")}</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
