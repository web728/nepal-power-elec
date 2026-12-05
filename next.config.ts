import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Script security policy
const scriptSrc = [
  "script-src",
  "'self'",
  "'unsafe-inline'",
  ...(isDev ? ["'unsafe-eval'"] : []),
  "https://www.googletagmanager.com",
  "https://*.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://www.google.com",
  "https://www.gstatic.com",
  "https://connect.facebook.net",
].join(" ");

// Content Security Policy
const contentSecurityPolicy = [
  "default-src 'self'",

  scriptSrc,

  // Styles and Google Fonts
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com",

  // Images and analytics tracking pixels
  "img-src 'self' data: blob: https:",

  // Fonts
  "font-src 'self' data: https://fonts.gstatic.com",

  // Google Analytics, Google Tag Manager, Supabase
  [
    "connect-src",
    "'self'",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://*.googletagmanager.com",
    "https://*.supabase.co",
    "wss://*.supabase.co",
    "https://www.google.com",
    "https://*.g.doubleclick.net",
    ...(isDev ? ["ws://localhost:*", "ws://127.0.0.1:*"] : []),
  ].join(" "),

  // Google Maps, reCAPTCHA and Facebook embeds
  [
    "frame-src",
    "'self'",
    "https://www.google.com",
    "https://maps.google.com",
    "https://*.google.com",
    "https://recaptcha.google.com",
    "https://www.facebook.com",
    "https://web.facebook.com",
    "https://*.facebook.com",
  ].join(" "),

  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

// Security headers
const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  poweredByHeader: false,

  // Image optimization
  images: {
    deviceSizes: [
      640,
      750,
      828,
      1080,
      1200,
      1920,
    ],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // Global security and cache headers
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },

      // PDF caching
      {
        source: "/downloads/:path*.pdf",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=3600, must-revalidate",
          },
        ],
      },

      // Campaign routes must never be cached
      {
        source: "/register-to-visit/:campaign",
        headers: [
          {
            key: "Cache-Control",
            value:
              "no-store, no-cache, must-revalidate, max-age=0",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },

  // Default visitor registration redirect
  async redirects() {
    return [
      {
        source: "/register-to-visit",
        destination:
          "https://exporegistration.in/nepalpowerelec-visitor.aspx",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;