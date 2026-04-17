import Link from "next/link";

const endpoints = [
  {
    method: "GET",
    path: "/api/v1/photos/gallery",
    description: "Llista totes les fotos de la galeria agrupades per any i edifici",
  },
  {
    method: "GET",
    path: "/api/v1/photos/gallery/{year}",
    description: "Fotos d'un any concret",
  },
  {
    method: "GET",
    path: "/api/v1/photos/gallery/{year}/{building}",
    description: "Fotos d'un edifici i any concrets",
  },
  {
    method: "GET",
    path: "/api/v1/photos/about",
    description: "Fotos dels membres de l'equip",
  },
  {
    method: "GET",
    path: "/api/v1/photos/about/{member}",
    description: "Foto d'un membre concret (per slug, ex: yeray-zalaya)",
  },
  {
    method: "GET",
    path: "/api/v1/photos/logo",
    description: "Metadades del logotip (URL i nom del fitxer)",
  },
  {
    method: "GET",
    path: "/api/v1/photos/file/{path}",
    description: "Serveix un fitxer d'imatge directament des del servidor",
  },
  {
    method: "GET",
    path: "/api/openapi.json",
    description: "Especificació OpenAPI 3.0 d'aquesta API",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white font-mono">
      {/* Header */}
      <div className="border-b border-[#2a2a2a] px-6 py-4 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/api/v1/photos/file/public/lavabos-fib-logo.png"
          alt="lavabos-fib logo"
          width={32}
          height={32}
        />
        <span className="font-extrabold text-xl text-[#e74c3c]">
          lavabos-fib
        </span>
        <span className="text-xs bg-[#e74c3c] text-white px-2 py-0.5 font-bold">
          API
        </span>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        {/* Hero */}
        <section className="space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-white">
            Photo API
          </h1>
          <p className="text-[#a0a0a0] text-lg leading-relaxed max-w-2xl">
            API de fotos per a{" "}
            <span className="text-[#e74c3c]">lavabos-fib</span>. Proporciona
            accés a la galeria d&apos;imatges, les fotos de l&apos;equip i el
            logotip del projecte. Totes les imatges s&apos;emmagatzemen al
            servidor i es serveixen directament des d&apos;aquesta API.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <Link
              href="/docs"
              className="inline-block bg-[#e74c3c] text-white font-bold px-5 py-2.5 hover:bg-[#c0392b] transition-colors"
            >
              Documentació interactiva →
            </Link>
            <a
              href="/api/openapi.json"
              className="inline-block border border-[#2a2a2a] text-[#a0a0a0] font-bold px-5 py-2.5 hover:border-[#e74c3c] hover:text-white transition-colors"
            >
              openapi.json
            </a>
          </div>
        </section>

        {/* Base URL */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest">
            Base URL
          </h2>
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] px-4 py-3 text-[#e74c3c] text-sm overflow-x-auto">
            {process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001"}
          </div>
        </section>

        {/* Endpoints */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest">
            Endpoints
          </h2>
          <div className="border border-[#2a2a2a] divide-y divide-[#2a2a2a]">
            {endpoints.map((ep) => (
              <div
                key={ep.path}
                className="flex items-start gap-4 px-4 py-3 hover:bg-[#1a1a1a] transition-colors"
              >
                <span className="shrink-0 text-xs font-bold text-[#27ae60] bg-[#0d2b18] px-2 py-0.5 mt-0.5">
                  {ep.method}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm text-white break-all">{ep.path}</div>
                  <div className="text-xs text-[#666]">{ep.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Example response */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest">
            Exemple — /api/v1/photos/gallery
          </h2>
          <pre className="bg-[#1a1a1a] border border-[#2a2a2a] px-4 py-4 text-xs text-[#a0a0a0] overflow-x-auto whitespace-pre-wrap">{`{
  "data": [
    {
      "year": "2025",
      "buildings": [
        {
          "building": "B5",
          "images": [
            "https://api.lavabos-fib.cat/api/v1/photos/file/2025/B5/photo1.jpg"
          ]
        }
      ]
    }
  ]
}`}</pre>
        </section>
      </div>
    </main>
  );
}
