/** Tells search engines what is on the page, in the words of schema.org. */
export function JsonLd({ data }: { data: Readonly<Record<string, unknown>> }) {
  // A name from the catalog must not be able to close the script.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }} />
}
