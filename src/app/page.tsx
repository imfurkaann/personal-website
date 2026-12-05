import { ScrollGovernor } from "@/components/ui/ScrollGovernor";
import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Process } from "@/components/sections/Process";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <ScrollGovernor />
      <Nav />
      <main>
        <Hero />
        <About />
        <Experience />
        <Process />
        <Contact />
      </main>
    </>
  );
}
