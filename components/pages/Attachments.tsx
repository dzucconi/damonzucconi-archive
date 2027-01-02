import { Stack } from "@auspices/iris";
import { gql } from "urql";
import type { Attachment_FileFragment } from "../../generated/graphql";
import { AudioPlayerList, isAudioUrl } from "./AudioPlayerList";

export const ATTACHMENT_FILE_FRAGMENT = gql`
  fragment Attachment_file on Attachment {
    id
    url
    title
    file_name
  }
`;

export function Attachments({
  attachments,
  links = [],
}: {
  attachments: Attachment_FileFragment[];
  links?: { url: string; title: string }[];
}) {
  const files = attachments
    .filter(({ url }) => /^https?:\/\//i.test(url))
    .map(({ id, url, title, file_name }) => ({
      id: `attachment:${id}`,
      url,
      title: title || file_name,
    }));
  const downloads = files.filter(({ url }) => !isAudioUrl(url));
  const tracks = [
    ...files.filter(({ url }) => isAudioUrl(url)),
    ...links
      .filter(({ url }) => isAudioUrl(url))
      .map(({ url, title }) => ({ id: `link:${url}`, url, title })),
  ];

  return (
    <>
      {tracks.length > 0 && <AudioPlayerList tracks={tracks} />}
      {downloads.length > 0 && (
        <Stack gap="small">
          {downloads.map(({ id, title, url }) => (
            <a
              className="external"
              key={id}
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {title}
            </a>
          ))}
        </Stack>
      )}
    </>
  );
}
