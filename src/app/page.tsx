import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Problems from "@/components/Problems";
import Closing from "@/components/Closing";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white transition-colors dark:bg-[#09090B]">
      <Navbar />
      <main>
        <Hero />
        <Problems />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
