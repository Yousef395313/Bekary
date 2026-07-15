import { Link, useLocation } from "wouter";
import { useCart } from "@/context/cart-context";
import { ShoppingBag, Menu, X, Croissant, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { LANGUAGES, type LangCode } from "@/i18n";

export function Navbar() {
  const [location] = useLocation();
  const { itemCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();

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

  // Close lang menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];

  const handleLangChange = (code: LangCode) => {
    i18n.changeLanguage(code);
    setLangMenuOpen(false);
  };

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
            {t("nav.home")}
          </Link>
          <Link
            href="/menu"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location.startsWith("/menu") ? "text-primary" : "text-foreground/80"
            )}
          >
            {t("nav.menu")}
          </Link>
          <Link
            href="/about"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/about" ? "text-primary" : "text-foreground/80"
            )}
          >
            {t("nav.ourStory")}
          </Link>
          <Link
            href="/order"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/order" ? "text-primary" : "text-foreground/80"
            )}
          >
            {t("nav.catering")}
          </Link>
          <Link
            href="/find-us"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/find-us" ? "text-primary" : "text-foreground/80"
            )}
          >
            {t("findUs.navLabel")}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="relative" ref={langMenuRef}>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "flex items-center gap-1.5 px-2 h-9 text-foreground/80 hover:text-primary",
                isScrolled ? "" : "text-white hover:text-white/80"
              )}
              onClick={() => setLangMenuOpen((v) => !v)}
              aria-label="Change language"
            >
              <Globe className="h-4 w-4 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wide hidden sm:inline">
                {currentLang.code}
              </span>
            </Button>

            {langMenuOpen && (
              <div className="absolute end-0 top-full mt-2 w-40 bg-background border border-border rounded-xl shadow-xl overflow-hidden z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLangChange(lang.code)}
                    className={cn(
                      "w-full text-start px-4 py-2.5 text-sm transition-colors hover:bg-primary/10 hover:text-primary flex items-center justify-between",
                      i18n.language === lang.code ? "text-primary font-semibold bg-primary/5" : "text-foreground"
                    )}
                  >
                    {lang.label}
                    {i18n.language === lang.code && (
                      <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/cart"
            className="relative flex items-center justify-center p-2 text-foreground/80 hover:text-primary transition-colors"
            data-testid="link-cart"
          >
            <ShoppingBag className="h-6 w-6" />
            {itemCount > 0 && (
              <span className="absolute top-1 end-0 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-primary rounded-full border-2 border-background">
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
              {t("nav.home")}
            </Link>
            <Link
              href="/menu"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location.startsWith("/menu") ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              {t("nav.menu")}
            </Link>
            <Link
              href="/about"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/about" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              {t("nav.ourStory")}
            </Link>
            <Link
              href="/order"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/order" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              {t("nav.cateringOrders")}
            </Link>
            <Link
              href="/find-us"
              className={cn(
                "text-lg font-medium p-2 rounded-md",
                location === "/find-us" ? "bg-muted text-primary" : "text-foreground"
              )}
            >
              {t("findUs.navLabel")}
            </Link>

            {/* Mobile Language Switcher */}
            <div className="border-t border-border pt-4 mt-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-2 mb-2">Language</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { handleLangChange(lang.code); setMobileMenuOpen(false); }}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-sm font-medium transition-colors border",
                      i18n.language === lang.code
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:border-primary/50"
                    )}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
