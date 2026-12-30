import { BASE_URL, PROFILES, SITE_NAME } from "./site";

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
