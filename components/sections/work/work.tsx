"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { ContactSheet } from "./contact-sheet";
import { workContent } from "./work-content";
import styles from "./work.module.css";

export function Work() {
  const { locale } = useLanguage();
  const content = workContent[locale];

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <SectionHeading
          id="work-title"
          index={content.index}
          title={content.title}
          description={content.description}
        />
        <div className={styles.sheetWrap}>
          <ContactSheet />
        </div>
      </div>
    </section>
  );
}
