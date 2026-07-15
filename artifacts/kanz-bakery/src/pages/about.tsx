import { motion } from "framer-motion";
import bakerImage from "@assets/generated_images/about-baker.jpg";

export default function About() {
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
            The Heart of <br className="hidden md:block"/> Our Bakery
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground leading-relaxed"
          >
            We believe that good bread is more than sustenance—it's memory, tradition, and the center of the table.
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
              <h2 className="font-serif text-4xl font-bold mb-6">Our Heritage</h2>
              <div className="space-y-6 text-lg text-muted-foreground">
                <p>
                  Kanz Bakery opened its doors in 1994, but our story really begins three generations ago in a small village kitchen. The sourdough starter we use today is the very same one cultivated by our founder's grandfather.
                </p>
                <p>
                  We are stubbornly traditional. We don't use commercial yeast in our rustic loaves, opting instead for a slow, 48-hour fermentation process that develops complex flavors and the perfect, blistered crust.
                </p>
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
                <h3 className="font-serif text-2xl text-muted-foreground/50 mb-2">Since 1994</h3>
                <p className="text-sm font-medium tracking-widest uppercase text-muted-foreground/40">Handcrafted Daily</p>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-serif text-4xl font-bold mb-6">Our Values</h2>
              <ul className="space-y-8">
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">Time is an Ingredient</h3>
                  <p className="text-lg text-muted-foreground">Great bread cannot be rushed. We honor the time it takes for dough to rise and flavors to build.</p>
                </li>
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">Community First</h3>
                  <p className="text-lg text-muted-foreground">We aren't just selling pastries; we're feeding our neighbors. This bakery belongs to the community.</p>
                </li>
                <li>
                  <h3 className="text-2xl font-serif font-bold text-primary mb-2">Local & Honest</h3>
                  <p className="text-lg text-muted-foreground">We partner with local millers and farmers. No unpronounceable ingredients, ever.</p>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
