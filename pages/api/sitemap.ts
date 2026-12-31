import type { NextApiRequest, NextApiResponse } from "next";
import { gql } from "urql";
import type { SitemapQuery } from "../../generated/graphql";
import { BASE_URL } from "../../lib/site";
import { client } from "../../lib/urql";

const SITEMAP_QUERY = gql`
  query Sitemap {
    artworks(state: [SELECTED, PUBLISHED]) {
      slug
      updated_at(format: "%Y-%m-%d")
      images(state: [SELECTED, PUBLISHED]) {
        ...SitemapImage
      }
    }
    exhibitions(state: [SELECTED, PUBLISHED]) {
      slug
      updated_at(format: "%Y-%m-%d")
      images(state: [SELECTED, PUBLISHED]) {
        ...SitemapImage
      }
    }
    tags(state: [SELECTED, PUBLISHED], visibility: PUBLIC) {
      slug
      updated_at(format: "%Y-%m-%d")
    }
  }
  fragment SitemapImage on Image {
    resized(width: 1200, height: 1200) {
      urls {
        _1x
      }
    }
  }
`;

function xml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function entry(path: string, date?: string, images: string[] = []) {
  const lastmod = date ? `<lastmod>${xml(date)}</lastmod>` : "";
  const media = images
    .map(
      (url) => `<image:image><image:loc>${xml(url)}</image:loc></image:image>`,
    )
    .join("");
  return `<url><loc>${xml(BASE_URL + path)}</loc>${lastmod}${media}</url>`;
}

function sitemap({ artworks, exhibitions, tags }: SitemapQuery) {
  const pages = [
    "/",
    "/artworks",
    "/table",
    "/websites",
    "/exhibitions/solo",
    "/exhibitions/group",
    "/information",
    "/bio",
    "/cv",
    "/glosses",
  ];
  if (tags.length) pages.push("/tags");

  const urls = pages.map((path) => entry(path));
  for (const [section, records] of Object.entries({
    artworks,
    exhibitions,
    tags,
  })) {
    for (const record of records) {
      if (!record.slug) continue;
      urls.push(
        entry(
          `/${section}/${encodeURIComponent(record.slug)}`,
          record.updated_at,
          "images" in record
            ? record.images.map((image) => image.resized.urls._1x)
            : [],
        ),
      );
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>`;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }

  const { data, error } = await client
    .query<SitemapQuery>(SITEMAP_QUERY, {}, { requestPolicy: "network-only" })
    .toPromise();
  if (error || !data) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).end();
  }

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400",
  );
  res.send(sitemap(data));
}
