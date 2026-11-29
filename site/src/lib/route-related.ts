// Cross-links between the routes of a topic hub: the "More on this topic" block
// on a route page and in the site note of its route.md. Most readers land on one
// route and never see the hub, so each route names the rest of its topic.
// No framework imports, so plain Node can test it (scripts/route-related.test.mjs).

export interface HubShape {
  slug: string;
  title: string;
  sections: { heading: string; routes: { slug: string; why: string }[] }[];
}

export interface RelatedSection {
  heading: string;
  /** True when the section's order is the point (numbered steps). */
  sequence: boolean;
  routes: {
    slug: string;
    /** 1-based position in a sequence section; null elsewhere. */
    step: number | null;
    /** The hub's reason to read this route. */
    why: string;
  }[];
}

export interface RelatedGroup<H extends HubShape = HubShape> {
  hub: H;
  /** Where the route itself sits, when its own section is a sequence. */
  position: { heading: string; step: number; total: number } | null;
  sections: RelatedSection[];
}

/**
 * For each hub a route belongs to: the hub's other routes, in the hub's order.
 * `known` drops hub entries whose route is not published, so step numbers match
 * the hub page; `isSequence` says which section headings are numbered steps.
 */
export function relatedInHubs<H extends HubShape>(
  hubs: H[],
  slug: string,
  known: (slug: string) => boolean,
  isSequence: (heading: string) => boolean,
): RelatedGroup<H>[] {
  const groups: RelatedGroup<H>[] = [];
  for (const hub of hubs) {
    let found = false;
    let position: RelatedGroup["position"] = null;
    const seen = new Set<string>([slug]);
    const sections: RelatedSection[] = [];
    for (const section of hub.sections) {
      const live = section.routes.filter((r) => known(r.slug));
      const sequence = isSequence(section.heading);
      const routes: RelatedSection["routes"] = [];
      live.forEach((r, i) => {
        if (r.slug === slug) {
          found = true;
          if (sequence && !position) position = { heading: section.heading, step: i + 1, total: live.length };
          return;
        }
        if (seen.has(r.slug)) return;
        seen.add(r.slug);
        routes.push({ slug: r.slug, step: sequence ? i + 1 : null, why: r.why });
      });
      if (routes.length) sections.push({ heading: section.heading, sequence, routes });
    }
    if (found && sections.length) groups.push({ hub, position, sections });
  }
  return groups;
}
