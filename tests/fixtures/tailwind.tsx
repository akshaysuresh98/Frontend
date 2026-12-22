// Tailwind spellings of patterns the scanner already knows in plain CSS, and one headline it must leave alone.
export function Hero() {
  return (
    <main>
      <h1 className="text-5xl">Harbour tide tables<span className="sr-only"> for sailors</span></h1>
      <p className="text-[10px]">Updated hourly</p>
      <div className="h-40 bg-gradient-to-r from-purple-500 to-blue-500" />
      <a href="/tides">See the tides <span aria-hidden="true">→</span></a>
    </main>
  );
}
