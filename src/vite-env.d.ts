/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Resume link: a Google Docs share link or a direct PDF URL. */
  readonly VITE_RESUME_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
