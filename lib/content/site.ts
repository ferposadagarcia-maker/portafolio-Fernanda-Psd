interface SiteLink {
  readonly label: string;
  readonly href: string;
}

interface SiteConfig {
  readonly name: string;
  readonly shortName: string;
  readonly brand: string;
  readonly role: string;
  readonly focus: string;
  /**
   * Contact details are intentionally empty until real values are confirmed.
   * Never populate this with invented addresses or profiles.
   */
  readonly email: string | null;
  readonly links: readonly SiteLink[];
}

export const siteConfig: SiteConfig = {
  name: "Fernanda Posada",
  shortName: "Fer",
  brand: "Fernanda Posada — Full Stack Developer, Frontend Focused",
  role: "Full Stack Developer",
  focus: "Frontend Focused",
  email: null,
  links: [],
};
