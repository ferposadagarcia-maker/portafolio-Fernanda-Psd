import { siteConfig } from "@/lib/content/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)]">
      <div className="container-custom flex flex-col gap-3 py-8 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
        <p className="uppercase tracking-[0.18em]">
          © {year} {siteConfig.name} — {siteConfig.brand}
        </p>
        <p className="uppercase tracking-[0.18em]">Next.js · React · Tailwind CSS</p>
      </div>
    </footer>
  );
}
