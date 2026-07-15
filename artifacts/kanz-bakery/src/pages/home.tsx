import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetFeaturedItems, useGetMenuSummary } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { formatCurrency } from "@/lib/utils";
import heroImage from "@assets/generated_images/hero-bakery.jpg";
import bakerImage from "@assets/generated_images/about-baker.jpg";
import breadImage from "@assets/generated_images/category-bread.jpg";
import pastryImage from "@assets/generated_images/category-pastry.jpg";
import cakesImage from "@assets/generated_images/category-cakes.jpg";
import { ArrowRight, Croissant, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { toast } from "sonner";
import { motion } from "framer-motion";

const categoryImages: Record<string, string> = {
  bread: breadImage,
  pastries: pastryImage,
  cakes: cakesImage,
};

export default function Home() {
  const { data: featuredItems, isLoading: itemsLoading } = useGetFeaturedItems();
  const { data: categories, isLoading: categoriesLoading } = useGetMenuSummary();
  const { addItem } = useCart();

  const handleAddToCart = (item: any) => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
    });
    toast.success(`Added ${item.name} to cart`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[85vh] md:h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="Warm bakery interior" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="container relative z-10 mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block py-1 px-3 rounded-full border border-white/30 backdrop-blur-sm text-sm font-medium tracking-widest uppercase mb-6">
              Est. 1994
            </span>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold mb-6 drop-shadow-lg leading-tight">
              Baked with <br/><span className="text-primary italic">Heritage</span> & Love
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 text-white/90 drop-shadow">
              Step into warmth. We craft artisanal breads and delicate pastries using generations-old recipes and local ingredients.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="text-base h-14 px-8 rounded-full" asChild>
                <Link href="/menu">Explore Our Menu</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base h-14 px-8 rounded-full border-white/50 text-white hover:bg-white/10 bg-transparent backdrop-blur-sm" asChild>
                <Link href="/order">Order Catering</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-xl">
              <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Our Craft</h2>
              <p className="text-muted-foreground text-lg">Every morning, our bakers wake before dawn to prepare the day's fresh selections. Discover what we've made for you.</p>
            </div>
            <Button variant="ghost" className="group text-primary hover:text-primary/80 hover:bg-primary/10 self-start md:self-end" asChild>
              <Link href="/menu">
                View full menu <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-96 bg-muted animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories?.slice(0, 3).map((category, idx) => (
                <Link key={category.id} href={`/menu?category=${category.id}`}>
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1, duration: 0.6 }}
                    className="group relative h-96 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer block"
                  >
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                    <img 
                      src={categoryImages[category.slug] || heroImage} 
                      alt={category.name}
                      onError={(e) => {
                        // Fallback if image doesn't exist yet
                        (e.target as HTMLImageElement).src = heroImage;
                      }}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-8 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                      <h3 className="font-serif text-3xl font-bold text-white mb-2">{category.name}</h3>
                      <p className="text-white/80 font-medium flex items-center gap-2">
                        {category.itemCount} items
                        <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Items */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-serif text-4xl font-bold text-foreground mb-4">Neighborhood Favorites</h2>
            <p className="text-muted-foreground text-lg">The items our community comes back for time and time again.</p>
          </div>

          {itemsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-80 bg-muted animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredItems?.slice(0, 4).map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                >
                  <Card className="h-full flex flex-col group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden bg-background">
                    <Link href={`/menu/${item.id}`} className="block relative aspect-square overflow-hidden bg-muted">
                      {item.imageUrl ? (
                        <img 
                          src={item.imageUrl} 
                          alt={item.name}
                          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-secondary/10">
                          <Croissant className="w-12 h-12 text-muted-foreground/30" />
                        </div>
                      )}
                    </Link>
                    <CardContent className="p-6 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-2 gap-4">
                        <Link href={`/menu/${item.id}`}>
                          <h3 className="font-serif font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">
                            {item.name}
                          </h3>
                        </Link>
                        <span className="font-medium text-primary whitespace-nowrap">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      
                      <div className="mb-4">
                        {item.averageRating && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <StarRating rating={item.averageRating} size={14} />
                            <span>({item.ratingCount})</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
                        {item.description}
                      </p>
                      
                      <Button 
                        onClick={() => handleAddToCart(item)}
                        className="w-full rounded-full"
                        variant="secondary"
                      >
                        <ShoppingBag className="w-4 h-4 mr-2" /> Add to Cart
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Story Teaser */}
      <section className="py-24 bg-background overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 relative">
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-2xl"
              >
                <img 
                  src={bakerImage} 
                  alt="Our baker preparing fresh dough" 
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-primary rounded-full blur-[100px] opacity-20 -z-10"></div>
            </div>
            
            <div className="lg:w-1/2 max-w-xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
                  Three generations of <br/>warmth & flour.
                </h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  What started as a tiny storefront in 1994 has become the neighborhood's gathering place. We still use the same sourdough starter my grandfather brought over, feeding it daily with the same care.
                </p>
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  No shortcuts, no artificial preserves. Just flour, water, time, and an obsession with the perfect crust.
                </p>
                <Button size="lg" className="rounded-full px-8" asChild>
                  <Link href="/about">Read Our Story</Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
