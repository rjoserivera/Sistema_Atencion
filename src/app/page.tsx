import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Problems from "@/components/Problems";
import Steps from "@/components/Steps";
import LivePanel from "@/components/LivePanel";
import Closing from "@/components/Closing";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Hero />
        <Problems />
        <Steps />
        <LivePanel />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
