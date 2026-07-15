import { useState, useMemo } from "react";
import { Link, useSearch } from "wouter";
import { useListCategories, useListMenuItems } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/context/cart-context";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Filter, Loader2, Croissant } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getMenuItemText } from "@/hooks/useMenuItemText";

export default function Menu() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const categoryParam = searchParams.get("category");
  const { t, i18n } = useTranslation();
  
  const [activeCategory, setActiveCategory] = useState<number | null>(
    categoryParam ? parseInt(categoryParam) : null
  );

  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  
  const queryParams = useMemo(() => ({
    categoryId: activeCategory || undefined
  }), [activeCategory]);
  
  const { data: menuItems, isLoading: itemsLoading } = useListMenuItems(queryParams);
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent, item: any) => {
    e.preventDefault();
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
    });
    toast.success(`${t("menu.addToCart")}: ${item.name}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Menu Header */}
      <section className="bg-card py-16 md:py-24 border-b border-border">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-6 text-foreground">{t("menu.title")}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("menu.subtitle")}
          </p>
        </div>
      </section>

      <section className="py-12 container mx-auto px-4 md:px-6 flex flex-col md:flex-row gap-8">
        {/* Categories Sidebar */}
        <div className="w-full md:w-64 shrink-0">
          <div className="sticky top-24">
            <h3 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
              <Filter className="h-5 w-5 text-primary" /> {t("menu.categories")}
            </h3>
            
            {categoriesLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-10 bg-muted animate-pulse rounded-md" />
                ))}
              </div>
            ) : (
              <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-4 md:pb-0 scrollbar-hide">
                <Button 
                  variant={activeCategory === null ? "default" : "ghost"}
                  className={`justify-start whitespace-nowrap rounded-full md:rounded-md ${activeCategory === null ? "" : "hover:bg-primary/10"}`}
                  onClick={() => setActiveCategory(null)}
                >
                  {t("menu.allItems")}
                </Button>
                {categories?.map((category) => (
                  <Button
                    key={category.id}
                    variant={activeCategory === category.id ? "default" : "ghost"}
                    className={`justify-start whitespace-nowrap rounded-full md:rounded-md ${activeCategory === category.id ? "" : "hover:bg-primary/10"}`}
                    onClick={() => setActiveCategory(category.id)}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 min-w-0">
          {itemsLoading ? (
            <div className="flex justify-center items-center py-32">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : menuItems && menuItems.length > 0 ? (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence>
                {menuItems.map((item) => {
                  const { name: itemName, description: itemDesc } = getMenuItemText(item, t, i18n);
                  return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Link href={`/menu/${item.id}`} className="block h-full group">
                      <Card className="h-full flex flex-col hover:shadow-lg transition-shadow duration-300 border-border/50 overflow-hidden bg-background">
                        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                          {item.imageUrl ? (
                            <img 
                              src={item.imageUrl} 
                              alt={itemName}
                              className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-secondary/10">
                              <Croissant className="w-12 h-12 text-muted-foreground/30" />
                            </div>
                          )}
                          {!item.isAvailable && (
                            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                              <Badge variant="secondary" className="text-sm px-3 py-1 font-bold">{t("menu.soldOut")}</Badge>
                            </div>
                          )}
                          {item.isFeatured && item.isAvailable && (
                            <div className="absolute top-3 end-3">
                              <Badge className="bg-primary text-white border-none shadow-md">{t("menu.featured")}</Badge>
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5 flex flex-col flex-1">
                          <div className="flex justify-between items-start gap-4 mb-2">
                            <h3 className="font-serif font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                              {itemName}
                            </h3>
                            <span className="font-bold text-primary shrink-0">
                              {formatCurrency(item.price)}
                            </span>
                          </div>
                          
                          <div className="mb-3">
                            {item.averageRating ? (
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <StarRating rating={item.averageRating} size={14} />
                                <span>({item.ratingCount})</span>
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">{t("menu.noRatingsYet")}</div>
                            )}
                          </div>
                          
                          <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
                            {itemDesc}
                          </p>
                          
                          <Button 
                            onClick={(e) => handleAddToCart(e, item)}
                            disabled={!item.isAvailable}
                            className="w-full rounded-full"
                            variant={item.isAvailable ? "secondary" : "outline"}
                          >
                            <ShoppingBag className="w-4 h-4 me-2" /> 
                            {item.isAvailable ? t("menu.addToCart") : t("menu.unavailable")}
                          </Button>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="text-center py-32 bg-card rounded-2xl border border-border border-dashed">
              <Croissant className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="font-serif text-2xl font-bold mb-2">{t("menu.noItemsFound")}</h3>
              <p className="text-muted-foreground">{t("menu.noItemsSubtitle")}</p>
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => setActiveCategory(null)}
              >
                {t("menu.clearFilters")}
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
