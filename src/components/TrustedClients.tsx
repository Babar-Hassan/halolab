const logos = Array.from({ length: 13 }, (_, i) => `/images/clients/client-${i + 1}.svg`);

export default function TrustedClients() {
  return (
    <section className="py-4 overflow-hidden" aria-label="Trusted by 500+ global clients">
      <div className="halo-container mb-8">
        <div className="flex items-center gap-6">
          <div className="h-px flex-1 bg-white/30" />
          <div className="font-serif-italic text-[1.375rem] text-white/75 tracking-[0.02em] shrink-0">
            Trusted by 500+ global clients
          </div>
          <div className="h-px flex-1 bg-white/30" />
        </div>
      </div>
      <div className="border-y border-white/25 py-8 overflow-hidden">
        <div className="halo-marquee-track items-center">
          {[...logos, ...logos].map((src, index) => (
            <div
              key={index}
              aria-hidden={index >= logos.length || undefined}
              className="px-8 sm:px-12 flex items-center justify-center shrink-0"
            >
              <img
                src={src}
                alt={`Halo Lab client ${(index % logos.length) + 1}`}
                className="h-8 sm:h-9 w-auto object-contain opacity-75 hover:opacity-100 transition-opacity duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
