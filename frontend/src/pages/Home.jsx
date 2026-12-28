
import Navbar from "../layouts/Navbar";
import Hero from "../components/home/Hero";
import Solution from "../components/home/Solution";
import HowItWorks from "../components/home/HowItWorks";
import WhyChoose from "../components/home/WhyChoose";
import Mission from "../components/home/Mission";
import FAQ from "../components/home/FAQ";
import CTA from "../components/home/CTA";
import Footer from "../layouts/Footer";
import AboutSection from "../components/home/AboutSection";
export default function Home() {
  return (
   <>
  <Navbar />
  <Hero />
  <AboutSection />
  <Solution />
  <HowItWorks />
  <WhyChoose />
  <Mission />
  <FAQ />
  <CTA />
  <Footer />
</>
  );
}
