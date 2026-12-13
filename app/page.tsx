import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/sections/Hero";
import Problem from "@/components/sections/Problem";
import HowItWorks from "@/components/sections/HowItWorks";
import Trades from "@/components/sections/Trades";
import UseCase from "@/components/sections/UseCase";
import Audiences from "@/components/sections/Audiences";
import Trust from "@/components/sections/Trust";
import FinalCTA from "@/components/sections/FinalCTA";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <Trades />
        <UseCase />
        <Audiences />
        <Trust />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}