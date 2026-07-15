import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal, itemCount } = useCart();
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
          })),
          successUrl: `${window.location.origin}/payment/success`,
          failureUrl: `${window.location.origin}/payment/failure`,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? t("cart.checkoutError"));
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : t("cart.checkoutError"));
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="font-serif text-3xl font-bold mb-4 text-foreground">{t("cart.empty")}</h2>
        <p className="text-muted-foreground mb-8 text-center max-w-md">
          {t("cart.emptyText")}
        </p>
        <Button size="lg" className="rounded-full px-8" asChild>
          <Link href="/menu">{t("cart.exploreMenu")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <h1 className="font-serif text-4xl font-bold mb-10 text-foreground">{t("cart.title")}</h1>
        
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
              <div className="p-6 border-b border-border bg-muted/30">
                <h3 className="font-bold text-foreground">{t("cart.itemCount", { count: itemCount })}</h3>
              </div>
              <ul className="divide-y divide-border">
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.li 
                      key={item.menuItemId}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-6 flex flex-col sm:flex-row gap-6"
                    >
                      {/* Image */}
                      <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-muted">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-secondary/20 text-muted-foreground text-xs">{t("cart.noImage")}</div>
                        )}
                      </div>
                      
                      {/* Details & Controls */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <div>
                            <Link href={`/menu/${item.menuItemId}`}>
                              <h4 className="font-serif font-bold text-lg hover:text-primary transition-colors">
                                {item.name}
                              </h4>
                            </Link>
                            <p className="text-muted-foreground font-medium mt-1">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                          <p className="font-bold text-foreground text-lg">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-auto">
                          <div className="flex items-center gap-2 bg-background rounded-full p-1 border border-border">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-full"
                              onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-full"
                              onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeItem(item.menuItemId)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-24 bg-card border-border shadow-md">
              <CardContent className="p-6">
                <h3 className="font-serif text-xl font-bold mb-6 pb-4 border-b border-border">{t("cart.orderSummary")}</h3>
                
                <div className="space-y-4 mb-6 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t("cart.subtotal")}</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{t("cart.estimatedTax")}</span>
                    <span>{formatCurrency(subtotal * 0.08)}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-end mb-8 pt-4 border-t border-border">
                  <span className="font-bold text-foreground">{t("cart.total")}</span>
                  <span className="font-serif text-3xl font-bold text-primary">
                    {formatCurrency(subtotal * 1.08)}
                  </span>
                </div>
                
                {checkoutError && (
                  <div className="flex items-start gap-2 text-destructive text-sm mb-4 bg-destructive/10 rounded-lg p-3">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg rounded-xl shadow-md group"
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="me-2 h-5 w-5 animate-spin" />
                      {t("cart.preparingCheckout")}
                    </>
                  ) : (
                    <>
                      {t("cart.proceedToCheckout")}
                      <ArrowRight className="ms-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
                
                <p className="text-center text-xs text-muted-foreground mt-4">
                  {t("cart.scheduleNote")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
