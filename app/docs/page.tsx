"use client";

import Script from "next/script";

export default function DocsPage() {
  const specUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/openapi.json`;

  return (
    <>
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />
      <div className="min-h-screen bg-white">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/v1/photos/file/logo_lavabos-fib.png"
            alt="lavabos-fib logo"
            width={28}
            height={28}
          />
          <span className="font-extrabold text-lg text-[#c0392b]">
            lavabos-fib
          </span>
          <span className="text-gray-400 font-mono text-sm">/ API docs</span>
        </div>
        <div id="swagger-ui" />
      </div>
      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={() => {
          // @ts-expect-error SwaggerUIBundle is loaded from CDN
          window.SwaggerUIBundle({
            url: specUrl,
            dom_id: "#swagger-ui",
            presets: [
              // @ts-expect-error SwaggerUIBundle is loaded from CDN
              window.SwaggerUIBundle.presets.apis,
              // @ts-expect-error SwaggerUIBundle is loaded from CDN
              window.SwaggerUIBundle.SwaggerUIStandalonePreset,
            ],
            layout: "BaseLayout",
          });
        }}
      />
    </>
  );
}
