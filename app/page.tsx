import type { Metadata } from "next";
import DonneesStructurees from "@/components/DonneesStructurees";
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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <DonneesStructurees />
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