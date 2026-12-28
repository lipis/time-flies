// All of them can be opened from a link outside the site
const PAGES = ["", "/poures", "/family", "/now"];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep "next dev" from adding an AGENTS.md to the repo
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The link preview image reads its fonts from disk
  outputFileTracingIncludes: {
    "/api/og": ["./assets/fonts/*.woff"],
  },
  i18n: {
    // The texts are in the "locales" folder
    locales: ["en", "el"],
    defaultLocale: "en",
    // Next only does it for the home page. The redirects below do it for all.
    localeDetection: false,
  },
  // Greek for those who picked it before, or whose browser is in Greek. "/en" is
  // how Next calls the addresses without a language. The rest of the link, with
  // the date and the label, is kept.
  redirects: async () =>
    PAGES.flatMap((page) => {
      const redirect = {
        source: `/en${page}`,
        destination: `/el${page}`,
        locale: false,
        permanent: false,
      };
      return [
        {
          ...redirect,
          has: [{ type: "cookie", key: "NEXT_LOCALE", value: "el" }],
        },
        {
          ...redirect,
          has: [{ type: "header", key: "accept-language", value: "^el\\b.*" }],
          missing: [{ type: "cookie", key: "NEXT_LOCALE" }],
        },
      ];
    }),
};

export default nextConfig;
