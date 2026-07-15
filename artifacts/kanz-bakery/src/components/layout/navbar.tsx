import { Link, useLocation } from "wouter";
import { useCart } from "@/context/cart-context";
import { ShoppingBag, Menu, X, Croissant } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();
  const { itemCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-sm border-b border-border shadow-sm py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Croissant className="h-8 w-8 text-primary group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-serif text-2xl font-bold tracking-tight text-foreground">
            Kanz
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/" ? "text-primary" : "text-foreground/80"
            )}
          >
            Home
          </Link>
          <Link
            href="/menu"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location.startsWith("/menu") ? "text-primary" : "text-foreground/80"
            )}
          >
            Menu
          </Link>
          <Link
            href="/about"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/about" ? "text-primary" : "text-foreground/80"
            )}
          >
            Our Story
          </Link>
          <Link
            href="/order"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/order" ? "text-primary" : "text-foreground/80"
            )}
          >
            Catering
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            className="relative flex items-center justify-center p-2 text-foreground/80 hover:text-primary transition-colors"
            data-testid="link-cart"
          >
            <ShoppingBag className="h-6 w-6" />
            {itemCount > 0 && (
              <span className="absolute top-1 right-0 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-primary rounded-full border-2 border-background">
                {itemCount}
              </span>
            )}
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-border shadow-md animate-in slide-in-from-top-2">
          <nav className="flex flex-col py-4 px-4 gap-4">
            <Link
              href="/"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              Home
            </Link>
            <Link
              href="/menu"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location.startsWith("/menu") ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              Menu
            </Link>
            <Link
              href="/about"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/about" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              Our Story
            </Link>
            <Link
              href="/order"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/order" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              Catering & Orders
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
