import { Link } from "wouter";
import { Croissant, Instagram, Facebook, Twitter, MapPin, Clock, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-secondary text-secondary-foreground pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 group mb-6">
              <Croissant className="h-8 w-8 text-primary group-hover:rotate-12 transition-transform duration-300" />
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                Kanz
              </span>
            </Link>
            <p className="text-secondary-foreground/80 leading-relaxed mb-6 font-sans text-sm md:text-base">
              {t("footer.tagline")}
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-primary transition-colors text-white">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-primary transition-colors text-white">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-white/10 rounded-full hover:bg-primary transition-colors text-white">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-6 text-white">{t("footer.explore")}</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/" className="text-secondary-foreground/80 hover:text-white transition-colors">{t("footer.home")}</Link>
              </li>
              <li>
                <Link href="/menu" className="text-secondary-foreground/80 hover:text-white transition-colors">{t("footer.ourMenu")}</Link>
              </li>
              <li>
                <Link href="/about" className="text-secondary-foreground/80 hover:text-white transition-colors">{t("footer.ourStory")}</Link>
              </li>
              <li>
                <Link href="/order" className="text-secondary-foreground/80 hover:text-white transition-colors">{t("footer.catering")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-6 text-white">{t("footer.visitUs")}</h3>
            <ul className="space-y-4 text-secondary-foreground/80">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-primary" />
                <span>124 Baker Street,<br />Golden Hill, NY 10001</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-primary" />
                <span>(555) 123-4567</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-xl mb-6 text-white">{t("footer.hours")}</h3>
            <ul className="space-y-4 text-secondary-foreground/80">
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-primary" />
                <div className="flex flex-col gap-1 w-full">
                  <div className="flex justify-between">
                    <span>{t("footer.monFri")}</span>
                    <span>7am - 6pm</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("footer.saturday")}</span>
                    <span>8am - 5pm</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("footer.sunday")}</span>
                    <span>8am - 2pm</span>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center text-secondary-foreground/60 text-sm">
          <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}
