import React from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import CommissionsSection from "../components/CommissionsSection";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <CommissionsSection />
      <AboutSection />
      <Footer />
    </main>
  );
}