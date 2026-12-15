import './not-found.css';

// Why: this root not-found is a rare fallback (the [locale]/not-found handles the
// localized cases). We stack both languages instead of detecting the locale to
// keep the file zero-dependency and synchronously rendered.
export default function NotFound() {
  return (
    <>
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <h1 className="animate-blink font-pressStart2P text-base font-bold text-slate-50 sm:text-lg md:text-2xl lg:text-4xl">
          404 - Page non trouvée
        </h1>
        <h2 className="font-pressStart2P text-sm text-slate-50 sm:text-base md:text-lg lg:text-2xl">
          404 - Page not found
        </h2>
      </div>
    </>
  );
}
