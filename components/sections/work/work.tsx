"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProjectsImageAvailability } from "@/lib/content/projects";
import { ContactSheet } from "./contact-sheet";
import { workContent } from "./work-content";
import styles from "./work.module.css";

interface WorkProps {
  readonly imagesAvailable: ProjectsImageAvailability;
}

export function Work({ imagesAvailable }: WorkProps) {
  const { locale } = useLanguage();
  const content = workContent[locale];

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-14 md:py-20">
        <SectionHeading
          id="work-title"
          index={content.index}
          title={content.title}
          description={content.description}
        />
        <div className={styles.sheetWrap}>
          <ContactSheet imagesAvailable={imagesAvailable} />
        </div>
      </div>
    </section>
  );
}
