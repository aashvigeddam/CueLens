/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV === "development"

/**
 * Content Security Policy.
 *
 * Notes on the two relaxations, so they are deliberate rather than inherited:
 *
 * - style-src 'unsafe-inline': the UI styles elements through React's style
 *   prop, which produces inline style attributes.
 * - script-src 'unsafe-inline': Next.js emits inline bootstrap and hydration
 *   scripts. Removing it requires per-request nonces via middleware. The
 *   exposure is limited here because no template renders raw HTML
 *   (dangerouslySetInnerHTML appears nowhere) and the app stores no session,
 *   cookie, or token that an injected script could steal.
 *
 * 'unsafe-eval' is granted only in development, where Next.js needs it for
 * hot reloading. Production builds run without it.
 */
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Screenshot previews are blob: URLs created in the browser and never uploaded twice.
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  // 'wasm-unsafe-eval' is required by the glTF loader's WebAssembly decoder for
  // the 3D brain. It permits WebAssembly compilation only, and unlike
  // 'unsafe-eval' it still blocks eval() of strings.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  // Same-origin plus blob:, which the glTF loader uses to fetch model textures
  // it has already decoded locally. The model call itself happens server side,
  // never from the browser, so no external origin is permitted.
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ")

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  // Uploaded screenshots are private; keep them out of cross-origin contexts.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
]

const nextConfig = {
  // Type errors must fail the build. A silent type error on the upload or
  // analysis path is exactly the kind of defect that reaches production.
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // Server identification adds nothing for users and helps fingerprinting.
  poweredByHeader: false,
  // The Stroop test page was removed; old links land on the scan page.
  async redirects() {
    return [{ source: "/test", destination: "/scan", permanent: true }]
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Analysis responses describe a private screenshot: never cache them.
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, private",
          },
        ],
      },
    ]
  },
}

export default nextConfig
