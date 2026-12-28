import { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { gql } from "urql";
import styles from "./label.module.css";
import QRCode from "qrcode";
import {
  ArtworkLabelQuery,
  ArtworkLabelSlugsQuery,
  Tombstone_ArtworkFragment,
} from "../../../generated/graphql";
import { client } from "../../../lib/urql";
import { TOMBSTONE_ARTWORK_FRAGMENT } from "../../../components/pages/Tombstone";

const BASE_URL = "https://www.damonzucconi.com";

const ARTWORK_LABEL_QUERY = gql`
  query ArtworkLabelQuery($id: ID!) {
    artwork(id: $id) {
      ...Tombstone_artwork
    }
  }
  ${TOMBSTONE_ARTWORK_FRAGMENT}
`;

const ARTWORK_LABEL_SLUGS_QUERY = gql`
  query ArtworkLabelSlugsQuery {
    artworks {
      slug
    }
  }
`;

type LabelPageProps = {
  artwork: Tombstone_ArtworkFragment;
  artworkUrl: string;
  qrCodeSvg: string;
  tombstoneQrCodeSvg: string;
  generatedAt: string;
};

const dimensionsToString = (artwork: Tombstone_ArtworkFragment) => {
  const { dimensions } = artwork;

  if (!dimensions) return null;

  const inches = dimensions.inches.to_s?.replace("in", "").trim();
  const centimeters = dimensions.centimeters.to_s?.replace("cm", "").trim();

  return [inches && `${inches} in`, centimeters && `${centimeters} cm`]
    .filter(Boolean)
    .join(" / ");
};

const createTombstoneLines = (artwork: Tombstone_ArtworkFragment) => {
  return [
    "Damon Zucconi",
    artwork.title,
    `${artwork.year}`,
    artwork.material,
    dimensionsToString(artwork),
    artwork.duration,
    artwork.collector_byline,
  ].filter(
    (detail): detail is string =>
      typeof detail === "string" && detail.length > 0,
  );
};

const formatGeneratedAt = (date: Date) => {
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
};

const ArtworkLabelPage = ({
  artwork,
  artworkUrl,
  qrCodeSvg,
  tombstoneQrCodeSvg,
  generatedAt,
}: InferGetStaticPropsType<typeof getStaticProps>) => {
  const router = useRouter();
  const half = router.query.half === "bottom" ? "bottom" : "top";
  const details = createTombstoneLines(artwork).slice(3);

  return (
    <>
      <Head>
        <title>{`${artwork.title} | Damon Zucconi`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <style>{"@page {size:letter;margin:0}"}</style>

      <div className={styles.sheet} data-half={half}>
        <main className={styles.label}>
          <aside className={styles.qr}>
            <div
              className={styles.qrCode}
              dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
            />
            <div
              className={styles.qrCode}
              dangerouslySetInnerHTML={{ __html: tombstoneQrCodeSvg }}
            />
          </aside>

          <section className={styles.artwork}>
            <div>Damon Zucconi</div>
            <h1>{artwork.title}</h1>
            <div>{artwork.year}</div>

            {details.length > 0 && (
              <div>
                {details.map((detail) => (
                  <div key={detail}>{detail}</div>
                ))}
              </div>
            )}
          </section>

          <section className={styles.signature}>
            <div className={styles.signatureLine} />
            <div className={styles.labelMeta}>
              <div className={styles.metaUrl}>{artworkUrl}</div>
              <div>Generated {generatedAt}</div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default ArtworkLabelPage;

export const getStaticProps: GetStaticProps<LabelPageProps> = async (ctx) => {
  const slug = ctx.params?.slug;

  if (typeof slug !== "string") {
    return { notFound: true };
  }

  const artworkUrl = `${BASE_URL}/artworks/${slug}`;
  const result = await client
    .query<ArtworkLabelQuery>(ARTWORK_LABEL_QUERY, { id: slug })
    .toPromise();

  if (result.error || !result.data) {
    return { notFound: true };
  }

  const qrCodeSvg = await QRCode.toString(artworkUrl, {
    type: "svg",
    margin: 1,
    width: 192,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
  const tombstoneQrCodeSvg = await QRCode.toString(
    createTombstoneLines(result.data.artwork).join("\n"),
    {
      type: "svg",
      margin: 1,
      width: 192,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    },
  );

  return {
    props: {
      artwork: result.data.artwork,
      artworkUrl,
      qrCodeSvg,
      tombstoneQrCodeSvg,
      generatedAt: formatGeneratedAt(new Date()),
    },
    revalidate: 60,
  };
};

export const getStaticPaths: GetStaticPaths = async () => {
  const { data } = await client
    .query<ArtworkLabelSlugsQuery>(ARTWORK_LABEL_SLUGS_QUERY, {})
    .toPromise();

  const paths = (data?.artworks ?? []).flatMap(({ slug }) => {
    if (typeof slug !== "string" || slug.length === 0) {
      return [];
    }

    return [{ params: { slug } }];
  });

  return { paths, fallback: "blocking" };
};
