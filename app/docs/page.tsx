"use client";

import Script from "next/script";

export default function DocsPage() {
  const specUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/openapi.json`;

  return (
    <>
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5.36.0/swagger-ui.css"
        integrity="sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc"
        crossOrigin="anonymous"
      />
      <div className="min-h-screen bg-white">
        <div className="border-b border-gray-200 px-6 py-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/api/v1/photos/file/public/lavabos-fib-logo.png?w=320"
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
        src="https://unpkg.com/swagger-ui-dist@5.36.0/swagger-ui-bundle.js"
        integrity="sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+"
        crossOrigin="anonymous"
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
