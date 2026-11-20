import { EntryExperience } from "@/components/entry/entry-experience";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { About } from "@/components/sections/about/about";
import { Contact } from "@/components/sections/contact/contact";
import { Hero } from "@/components/sections/hero/hero";
import { TechStack } from "@/components/sections/tech-stack/tech-stack";
import { Work } from "@/components/sections/work/work";
import { LanguageProvider } from "@/components/shared/language-provider";
import { getProjectsImageAvailability } from "@/lib/project-images";

export default function Home() {
  return (
    <LanguageProvider>
      <EntryExperience />
      <SiteHeader />
      <main id="top">
        <Hero />
        <About />
        <Work imagesAvailable={getProjectsImageAvailability()} />
        <TechStack />
        <Contact />
      </main>
      <SiteFooter />
    </LanguageProvider>
  );
}
