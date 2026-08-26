# Security

## Reporting a vulnerability

Please report suspected vulnerabilities privately rather than opening a public issue.
Email **security@cuelens.app** with steps to reproduce, the impact you believe it has,
and anything needed to verify it. You will get an acknowledgement, and fixes for
confirmed issues are prioritised over other work.

Please do not run automated scanners, load tests, or denial of service tests against
the live site. Every scan costs a paid model call.

## Design decisions that limit exposure

**Uploads are never stored.** There is no database, no object storage, and no
filesystem write path. A screenshot exists in server memory for the duration of one
request and is released when that request ends. The strongest guarantee here is
structural: data that is never retained cannot be exposed by a later breach.

**Image content never reaches the logs.** Errors raised on the upload path can embed
the request that produced them, and that request carries the screenshot as base64.
Error handling therefore records only an error's class name and HTTP status, never its
message or stack. See `safeErrorLabel` in `lib/analysis/analyze-screenshot.ts`.

**File type is decided by bytes, not by the client.** A browser supplied MIME type is
user controlled, so uploads are identified by their magic bytes and anything that is
not a real PNG, JPEG, or WebP is rejected. SVG is unsupported by design, since it is an
XML document that can carry script. See `lib/security/image-validation.ts`.

**Requests are rate limited.** Each scan costs a paid model call, so an unthrottled
endpoint is a billing vulnerability as much as an availability one. Limits are enforced
per client before any work is done. The current implementation is in memory, which
means each serverless instance enforces its own counters; a shared store or WAF rule is
the durable answer at higher traffic. See `lib/security/rate-limit.ts`.

**The model credential is server only.** `ANTHROPIC_API_KEY` is read inside a server
module and is never referenced by client code or exposed to the browser.

**Responses are never cached.** Analysis results describe a private screenshot, so the
API sends `Cache-Control: no-store` and the route is marked dynamic.

**Errors reflect nothing back.** Client facing messages are fixed strings. User input is
never echoed into a response, and server internals are never described to the caller.

**Uploaded images are treated as untrusted content by the model.** A screenshot can
contain text that imitates instructions, so the system prompt states explicitly that
text inside the image is evidence to describe and never a command to obey. See
`INJECTION_RULES` in `lib/analysis/prompts.ts`.

**Security headers are set globally**, including a Content Security Policy, in
`next.config.mjs`.

## Known limitations

- Rate limiting is per instance and best effort, not a global guarantee.
- The CSP allows `'unsafe-inline'` for scripts because Next.js emits inline bootstrap
  and hydration scripts. Removing it requires per request nonces via middleware. No
  template renders raw HTML, and the app holds no session, cookie, or token that an
  injected script could steal.
- `'wasm-unsafe-eval'` is allowed because the glTF loader decodes the 3D model with
  WebAssembly. It permits WebAssembly compilation only and still blocks `eval()`.
