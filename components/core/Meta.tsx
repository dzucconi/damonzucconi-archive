import { gql } from "urql";
import Head from "next/head";
import { useRouter } from "next/router";
import { FC } from "react";
import type { Meta_ImageFragment } from "../../generated/graphql";
import { artist, website } from "../../lib/seo";
import { BASE_URL, SITE_NAME } from "../../lib/site";

export const META_IMAGE_FRAGMENT = gql`
  fragment Meta_image on Image {
    resized(width: 1200, height: 630) {
      width
      height
      urls {
        src: _1x
      }
    }
  }
`;

type MetaProps = {
  title: string;
  description?: string;
  image?: Meta_ImageFragment["resized"];
  entity?: Record<string, unknown>;
  items?: string[];
  noIndex?: boolean;
  noFollow?: boolean;
  canonicalUrl?: string;
};

const TWITTER_HANDLE = "@dzucconi";

const toAbsoluteUrl = (value: string) => {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `${BASE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
};

export const Meta: FC<MetaProps> = ({
  title: _title,
  description,
  image,
  entity,
  items,
  noIndex = false,
  noFollow = noIndex,
  canonicalUrl,
}) => {
  const router = useRouter();
  const routePath = (router.asPath || "/").split("#")[0].split("?")[0];
  const url = canonicalUrl
    ? toAbsoluteUrl(canonicalUrl)
    : `${BASE_URL}${routePath}`;
  const imageUrl = image && toAbsoluteUrl(image.urls.src);
  const title = _title === SITE_NAME ? _title : `${_title} | ${SITE_NAME}`;
  const twitterCard = imageUrl ? "summary_large_image" : "summary";

  const page = {
    "@type": items ? "CollectionPage" : "WebPage",
    "@id": url,
    url,
    name: _title,
    description,
    mainEntity: items && {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: toAbsoluteUrl(item),
      })),
    },
    ...entity,
  };
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [artist, website, page],
  };

  return (
    <Head>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <meta
        name="robots"
        content={`${noIndex ? "noindex" : "index, max-image-preview:large"}, ${
          noFollow ? "nofollow" : "follow"
        }`}
      />
      <link rel="canonical" href={url} />
      <meta name="author" content={SITE_NAME} />
      {!noIndex && (
        <script
          key="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
      )}

      {/* Facebook */}
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      {imageUrl && image && (
        <>
          <meta property="og:image" content={imageUrl} />
          <meta property="og:image:secure_url" content={imageUrl} />
          <meta property="og:image:width" content={String(image.width)} />
          <meta property="og:image:height" content={String(image.height)} />
          <meta property="og:image:alt" content={_title} />
        </>
      )}

      {/* Twitter */}
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:creator" content={TWITTER_HANDLE} />
      <meta name="twitter:domain" content="damonzucconi.com" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:card" content={twitterCard} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
      {imageUrl && <meta name="twitter:image:alt" content={_title} />}
    </Head>
  );
};
