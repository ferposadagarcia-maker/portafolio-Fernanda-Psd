export interface ProjectImage {
  readonly src: string;
  readonly alt: string;
}

export interface Project {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly technologies: readonly string[];
  readonly image?: ProjectImage;
  readonly projectUrl?: string;
  readonly repositoryUrl?: string;
}

/**
 * Verified project data only.
 *
 * The list stays empty until real case studies, images and links are approved.
 * Do not add placeholder, sample or invented entries.
 */
export const projects: readonly Project[] = [];
