import type {
  ArtworksShowQuery,
  ExhibitionsShowQuery,
} from "../generated/graphql";
import { BASE_URL, PROFILES, SITE_NAME } from "./site";

type Artwork = ArtworksShowQuery["artwork"];
type Exhibition = ExhibitionsShowQuery["exhibition"];

export const artist = {
  "@type": "Person",
  "@id": BASE_URL + "/#artist",
  name: SITE_NAME,
  url: BASE_URL + "/information",
  sameAs: PROFILES.map(({ href }) => href.split("?")[0]),
};

export const website = {
  "@type": "WebSite",
  "@id": BASE_URL + "/#website",
  url: BASE_URL + "/",
  name: SITE_NAME,
  creator: { "@id": artist["@id"] },
};

// Some legacy "plain" notes still contain inline HTML.
function summary(...parts: (string | null | undefined)[]) {
  const plain = parts
    .map((part) =>
      part
        ?.replace(/<\/?[a-z][^>]*>/gi, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((part): part is string => Boolean(part))
    .map((part) => (/[.!?…]$/.test(part) ? part : part + "."))
    .join(" ");
  if (plain.length <= 180) return plain;
  const excerpt = plain.slice(0, 179).replace(/\s+\S*$/, "");
  const sentence = excerpt.match(/^.{65,}[.!?](?=\s|$)/);
  return sentence?.[0] ?? excerpt + "…";
}

export function datedTitle(title: string, year?: number | null) {
  return year ? `${title} (${year})` : title;
}

function imageObjects(images: (Artwork | Exhibition)["images"], label: string) {
  return images.map(({ title, description, display }) => ({
    "@type": "ImageObject",
    contentUrl: display.srcs._1x,
    name: title?.trim() || label,
    caption: description?.trim() || undefined,
  }));
}

export function artworkMeta(work: Artwork) {
  const title = datedTitle(work.title, work.year);
  const details = [
    work.material,
    work.dimensions?.centimeters.to_s,
    work.duration,
  ]
    .filter(Boolean)
    .join(", ");
  // The catalog does not designate a primary exhibition.
  const show = work.exhibitions.length === 1 ? work.exhibitions[0] : undefined;
  const webApp = work.src && /\bweb application\b/i.test(work.material ?? "");
  const description = summary(
    [`${title} by ${SITE_NAME}`, details].filter(Boolean).join(", "),
    work.descriptionPlain?.trim() || work.gloss,
    show &&
      `Exhibited in ${[show.title, show.venue, show.city].filter(Boolean).join(", ")}`,
  );

  return {
    title,
    description,
    canonicalUrl: "/artworks/" + work.slug,
    image: work.metaImages[0]?.resized,
    entity: {
      "@type": "VisualArtwork",
      name: work.title,
      identifier: work.slug,
      creator: { "@id": artist["@id"] },
      dateCreated: String(work.year),
      artMedium: work.material || undefined,
      workExample: webApp
        ? { "@type": "WebApplication", name: work.title, url: work.src }
        : undefined,
      image: imageObjects(work.images, title),
      "@reverse": work.exhibitions.length
        ? {
            workFeatured: work.exhibitions.map(({ slug }) => ({
              "@id": BASE_URL + "/exhibitions/" + slug,
            })),
          }
        : undefined,
    },
  };
}

export function exhibitionMeta(show: Exhibition) {
  const title = datedTitle(show.title, show.year);
  const place = [show.venue, show.city, show.country]
    .filter(Boolean)
    .join(", ");
  const dates = [show.startISO, show.endISO].filter(Boolean).join(" – ");
  const description = summary(
    show.title,
    place,
    dates || show.year?.toString(),
    show.descriptionPlain,
  );

  return {
    title,
    description,
    canonicalUrl: "/exhibitions/" + show.slug,
    image: show.metaImages[0]?.resized,
    entity: {
      "@type": "ExhibitionEvent",
      name: show.title,
      startDate: show.startISO || undefined,
      endDate: show.endISO || undefined,
      location: place
        ? {
            "@type": "Place",
            name: show.venue || show.city || show.country,
            address: {
              "@type": "PostalAddress",
              addressLocality: show.city || undefined,
              addressCountry: show.country || undefined,
            },
          }
        : undefined,
      image: imageObjects(show.images, title),
      workFeatured: show.artworks.map(({ slug, title }) => ({
        "@type": "VisualArtwork",
        "@id": BASE_URL + "/artworks/" + slug,
        name: title,
        creator: { "@id": artist["@id"] },
      })),
    },
  };
}

export function isPublic(state: string) {
  return state === "SELECTED" || state === "PUBLISHED";
}
