import { Navbar } from "./navbar";
import { Footer } from "./footer";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <Navbar />
      <main className="flex-1 mt-[80px]">
        {children}
      </main>
      <Footer />
    </div>
  );
}
