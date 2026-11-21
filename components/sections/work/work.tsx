"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import type { ProjectsImageAvailability } from "@/lib/content/projects";
import { workContent } from "@/lib/content/work";
import { ContactSheet } from "./contact-sheet";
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
      className="scroll-mt-32 overflow-x-clip border-t border-[var(--border)] md:scroll-mt-24"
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
