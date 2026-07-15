import { motion } from "framer-motion";
import bakerImage from "@assets/generated_images/about-baker.jpg";
import { useTranslation } from "react-i18next";

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Header */}
      <section className="bg-secondary/10 py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-6 text-center max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-5xl md:text-6xl font-bold mb-6 text-foreground"
          >
            {t("about.heroTitle")}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground leading-relaxed"
          >
            {t("about.heroSubtitle")}
          </motion.p>
        </div>
      </section>

      {/* Story Sections */}
      <section className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-32">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 md:order-1"
            >
              <h2 className="font-serif text-4xl font-bold mb-6">{t("about.ourHeritage")}</h2>
              <div className="space-y-6 text-lg text-muted-foreground">
                <p>{t("about.heritageText1")}</p>
                <p>{t("about.heritageText2")}</p>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="order-1 md:order-2 rounded-2xl overflow-hidden shadow-xl aspect-square"
            >
              <img src={bakerImage} alt="Baker shaping dough" className="w-full h-full object-cover" />
            </motion.div>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="rounded-2xl overflow-hidden shadow-xl aspect-square bg-muted flex items-center justify-center"
            >
              <div className="text-center p-8">
                <h3 className="font-serif text-2xl text-muted-foreground/50 mb-2">{t("about.since1994")}</h3>
                <p className="text-sm font-medium tracking-widest uppercase text-muted-foreground/40">{t("about.handcraftedDaily")}</p>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-4xl font-bold mb-6">{t("about.ourValues")}</h2>
              <ul className="space-y-8">
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">{t("about.timeIngredient")}</h3>
                  <p className="text-lg text-muted-foreground">{t("about.timeIngredientText")}</p>
                </li>
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">{t("about.communityFirst")}</h3>
                  <p className="text-lg text-muted-foreground">{t("about.communityFirstText")}</p>
                </li>
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">{t("about.localHonest")}</h3>
                  <p className="text-lg text-muted-foreground">{t("about.localHonestText")}</p>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
