const GOOGLE_DOC_ID = /docs\.google\.com\/document\/d\/([\w-]+)/;

/**
 * Turns the configured resume link into a direct PDF download URL.
 * Google Docs share/edit links are rewritten to their PDF export endpoint;
 * any other URL is used as-is.
 */
export const toResumeDownloadUrl = (url?: string): string | undefined => {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;

  const docId = trimmed.match(GOOGLE_DOC_ID)?.[1];
  return docId
    ? `https://docs.google.com/document/d/${docId}/export?format=pdf`
    : trimmed;
};

export const RESUME_DOWNLOAD_URL = toResumeDownloadUrl(
  import.meta.env.VITE_RESUME_URL,
);
