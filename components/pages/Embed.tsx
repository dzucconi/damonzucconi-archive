export function Embed({ html }: { html: string }) {
  return <div className="embed" dangerouslySetInnerHTML={{ __html: html }} />;
}
