import { useParams } from "wouter";
import { 
  useGetMenuItem, 
  useListMenuItemRatings, 
  useCreateRating,
  getGetMenuItemQueryKey,
  getListMenuItemRatingsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/context/cart-context";
import { toast } from "sonner";
import { useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, Minus, Plus, ShoppingBag, Loader2, Info } from "lucide-react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { getMenuItemText } from "@/hooks/useMenuItemText";

export default function MenuItemDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const queryClient = useQueryClient();
  const { addItem } = useCart();
  const { t, i18n } = useTranslation();
  
  const [quantity, setQuantity] = useState(1);
  const [ratingDraft, setRatingDraft] = useState({ stars: 5, reviewerName: "", comment: "" });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const { data: item, isLoading: itemLoading, error: itemError } = useGetMenuItem(id, {
    query: { enabled: !!id, queryKey: getGetMenuItemQueryKey(id) }
  });
  
  const { data: ratings, isLoading: ratingsLoading } = useListMenuItemRatings(id, {
    query: { enabled: !!id, queryKey: getListMenuItemRatingsQueryKey(id) }
  });
  
  const submitRating = useCreateRating();

  if (itemLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (itemError || !item) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <h2 className="font-serif text-3xl font-bold mb-4">{t("item.notFound")}</h2>
        <p className="text-muted-foreground mb-8">{t("item.notFoundText")}</p>
        <Button asChild>
          <Link href="/menu">{t("item.backToMenuBtn")}</Link>
        </Button>
      </div>
    );
  }

  const { name: itemName, description: itemDesc } = getMenuItemText(item, t, i18n);

  const handleAddToCart = () => {
    addItem({
      menuItemId: item.id,
      name: itemName,
      price: item.price,
      imageUrl: item.imageUrl,
    }, quantity);
    toast.success(t("item.addedToCart", { qty: quantity, name: itemName }));
    setQuantity(1);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    
    submitRating.mutate({
      data: {
        menuItemId: item.id,
        stars: ratingDraft.stars,
        reviewerName: ratingDraft.reviewerName || undefined,
        comment: ratingDraft.comment || undefined
      }
    }, {
      onSuccess: () => {
        toast.success(t("item.reviewSuccess"));
        setRatingDraft({ stars: 5, reviewerName: "", comment: "" });
        queryClient.invalidateQueries({ queryKey: getListMenuItemRatingsQueryKey(item.id) });
        queryClient.invalidateQueries({ queryKey: getGetMenuItemQueryKey(item.id) });
      },
      onError: () => {
        toast.error(t("item.reviewError"));
      },
      onSettled: () => {
        setIsSubmittingReview(false);
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Breadcrumb / Back */}
      <div className="container mx-auto px-4 md:px-6 py-6">
        <Link href="/menu" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors text-sm font-medium">
          <ArrowLeft className="h-4 w-4 me-2" /> {t("item.backToMenu")}
        </Link>
      </div>

      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
          {/* Image */}
          <div className="rounded-2xl overflow-hidden bg-muted aspect-square shadow-xl relative">
            {item.imageUrl ? (
              <img 
                src={item.imageUrl} 
                alt={itemName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-muted-foreground">{t("item.noImageAvailable")}</span>
              </div>
            )}
            {!item.isAvailable && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-md flex items-center justify-center">
                <h3 className="font-serif text-3xl font-bold text-foreground">{t("item.soldOutToday")}</h3>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary">
                {item.categoryName}
              </Badge>
              {item.isFeatured && (
                <Badge className="bg-amber-500 text-white border-none">{t("menu.featured")}</Badge>
              )}
            </div>
            
            <h1 className="font-serif text-4xl lg:text-5xl font-bold text-foreground mb-4">
              {itemName}
            </h1>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-primary">
                {formatCurrency(item.price)}
              </span>
              {item.averageRating && (
                <div className="flex items-center gap-2 border-s border-border ps-4">
                  <StarRating rating={item.averageRating} size={20} />
                  <span className="text-muted-foreground font-medium">
                    {item.averageRating.toFixed(1)} {t("item.reviews", { count: item.ratingCount })}
                  </span>
                </div>
              )}
            </div>
            
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {itemDesc}
            </p>

            {item.allergens && (
              <div className="bg-secondary/20 p-4 rounded-xl mb-8 flex items-start gap-3">
                <Info className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-foreground text-sm mb-1">{t("item.allergenInfo")}</h4>
                  <p className="text-sm text-muted-foreground">{item.allergens}</p>
                </div>
              </div>
            )}

            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm mb-8">
              <div className="flex items-center gap-6 mb-6">
                <div className="font-medium text-foreground">{t("item.quantity")}</div>
                <div className="flex items-center gap-3 bg-secondary/10 rounded-full p-1 border border-border">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || !item.isAvailable}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center font-bold text-lg">{quantity}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={!item.isAvailable}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {item.minOrderQty && item.minOrderQty > 1 && (
                <p className="text-sm text-amber-600 font-medium mb-4">
                  {t("item.minOrderQty", { qty: item.minOrderQty })}
                </p>
              )}

              <Button 
                size="lg" 
                className="w-full h-14 text-lg rounded-full shadow-md"
                onClick={handleAddToCart}
                disabled={!item.isAvailable || (item.minOrderQty !== undefined && quantity < item.minOrderQty)}
              >
                <ShoppingBag className="me-2 h-5 w-5" /> 
                {item.isAvailable
                  ? t("item.addToCartPrice", { price: formatCurrency(item.price * quantity) })
                  : t("item.currentlyUnavailable")}
              </Button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 max-w-4xl mx-auto">
          <h2 className="font-serif text-3xl font-bold mb-10 text-center border-b border-border pb-6">{t("item.customerReviews")}</h2>
          
          <div className="grid md:grid-cols-5 gap-12">
            {/* Review Form */}
            <div className="md:col-span-2">
              <Card className="bg-card border-border/60 shadow-sm sticky top-24">
                <CardContent className="p-6">
                  <h3 className="font-serif text-xl font-bold mb-4">{t("item.leaveReview")}</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">{t("item.rating")}</label>
                      <StarRating 
                        rating={ratingDraft.stars} 
                        interactive 
                        size={24}
                        onRatingChange={(s) => setRatingDraft({...ratingDraft, stars: s})} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">{t("item.nameOptional")}</label>
                      <input 
                        type="text" 
                        value={ratingDraft.reviewerName}
                        onChange={(e) => setRatingDraft({...ratingDraft, reviewerName: e.target.value})}
                        className="w-full bg-background border border-input rounded-md h-10 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder={t("item.namePlaceholder")}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">{t("item.review")}</label>
                      <textarea 
                        value={ratingDraft.comment}
                        onChange={(e) => setRatingDraft({...ratingDraft, comment: e.target.value})}
                        className="w-full bg-background border border-input rounded-md p-3 text-sm min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder={t("item.reviewPlaceholder")}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={isSubmittingReview}
                    >
                      {isSubmittingReview ? t("item.submitting") : t("item.submitReview")}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Review List */}
            <div className="md:col-span-3">
              {ratingsLoading ? (
                <div className="space-y-6">
                  {[1, 2].map(i => (
                    <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
                  ))}
                </div>
              ) : ratings && ratings.length > 0 ? (
                <div className="space-y-6">
                  {ratings.map((rating) => (
                    <div key={rating.id} className="border-b border-border pb-6 last:border-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-bold text-foreground block mb-1">
                            {rating.reviewerName || t("item.anonymous")}
                          </span>
                          <StarRating rating={rating.stars} size={14} />
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(rating.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                      {rating.comment && (
                        <p className="text-muted-foreground mt-3 leading-relaxed">
                          "{rating.comment}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-secondary/10 rounded-2xl border border-border border-dashed">
                  <p className="text-muted-foreground">{t("item.noReviewsYet")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
