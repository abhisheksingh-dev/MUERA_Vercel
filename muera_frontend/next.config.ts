import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Images uploaded in the admin live in Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      ...(supabaseUrl
        ? [{
            protocol: supabaseUrl.protocol.replace(':', '') as 'http' | 'https',
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: '/storage/v1/object/public/**',
          }]
        : []),
      {
        protocol: 'https',
        hostname: 'commonms.s3.ap-south-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'res-configurator.mirrorsize.com',
      },
      // Image URLs pasted into the admin can come from any site; an unknown host would
      // otherwise crash the whole page.
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // The journal (blog) and AI assist pages are switched off; send old links to the home page.
  async redirects() {
    return ["blog", "blog/:slug*", "ai-assist"].flatMap((path) => [
      { source: `/${path}`, destination: "/", permanent: false },
      { source: `/:locale(en|fr|it)/${path}`, destination: "/:locale", permanent: false },
    ]);
  },
};

export default withNextIntl(nextConfig);
