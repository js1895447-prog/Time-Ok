export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading products">
      <div className="bg-cream/60 py-20" />
      <div className="container-x py-12">
        <div className="h-12 animate-pulseSoft bg-sand/60" />
        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <li key={i} className="animate-pulseSoft bg-white">
              <div className="aspect-square bg-cream" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 bg-sand/70" />
                <div className="h-5 w-3/4 bg-sand/70" />
                <div className="h-9 bg-sand/50" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
