import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";        
import { getAllCars } from "../../lib/api";
import "./Catalog.css";

const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
  <rect width="100%" height="100%" fill="#f5f5f5"/>
  <g fill="none" stroke="#999" stroke-width="4">
    <rect x="60" y="200" width="680" height="180" rx="20"/>
    <circle cx="220" cy="400" r="40" fill="#ddd"/>
    <circle cx="580" cy="400" r="40" fill="#ddd"/>
  </g>
  <text x="50%" y="160" text-anchor="middle" font-family="Arial" font-size="28" fill="#777">Car image</text>
</svg>`);

const imageCache = new Map();

async function fetchWikiThumbByTitle(title, signal) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("format", "json");
  url.searchParams.set("pithumbsize", "800");
  url.searchParams.set("origin", "*");
  url.searchParams.set("titles", title);

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data?.query?.pages || {};
  const page = Object.values(pages)[0];
  return page?.thumbnail?.source || null;
}

async function resolveCarImage(car, signal) {
  if (imageCache.has(car.slug)) return imageCache.get(car.slug);

  const tries = [
    `${car.brand} ${car.model} ${car.year}`,
    `${car.brand} ${car.model}`,
    `${car.model} (${car.brand})`,
  ];

  for (const t of tries) {
    try {
      const src = await fetchWikiThumbByTitle(t, signal);
      if (src) {
        imageCache.set(car.slug, src);
        return src;
      }
    } catch {
      break;
    }
  }

  imageCache.set(car.slug, PLACEHOLDER_SVG);
  return PLACEHOLDER_SVG;
}

const fmtPrice = (n, cur = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: cur || "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n || 0));

const IcKm = () => (
  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 13l4-4"/><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
  </svg>
);
const IcAuto = () => (
  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/><path d="M9 9l6 6M11 5h6M7 19h6"/>
  </svg>
);
const IcUsers = () => (
  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IcFuel = () => (
  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 22V6a2 2 0 0 1 2-2h7v18H5a2 2 0 0 1-2-2z"/>
    <path d="M14 9h4l3 3v6a2 2 0 0 1-2 2h-5"/>
  </svg>
);

const CarsGrid = ({ selectedBrand = "", selectedBodyType = "" }) => {
  const [cars, setCars] = useState([]);
  const [imgMap, setImgMap] = useState({});
  const [loading, setLoading] = useState(true);
  const abortRef = useRef(null);

  const navigate = useNavigate();                 

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getAllCars()
      .then((data) => mounted && setCars(data))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    return cars.filter((c) => {
      const brandOk = !selectedBrand || c.brand === selectedBrand;
      const typeOk = !selectedBodyType || c.body_type === selectedBodyType;
      return brandOk && typeOk;
    });
  }, [cars, selectedBrand, selectedBodyType]);

  useEffect(() => {
    let mounted = true;
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    (async () => {
      const entries = await Promise.all(
        filtered.map(async (car) => [
          car.slug,
          await resolveCarImage(car, abortRef.current.signal),
        ])
      );
      if (!mounted) return;
      setImgMap((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    })();

    return () => {
      mounted = false;
      if (abortRef.current) abortRef.current.abort();
    };
  }, [filtered]);

  if (loading) return <div className="skeleton-grid">Loading cars…</div>;
  if (filtered.length === 0) return <div className="empty">No cars found.</div>;

  return (
    <section className="catalog-wrap">
      <div className="cars-grid">
        {filtered.map((car, i) => {
          const src = imgMap[car.slug] || PLACEHOLDER_SVG;
          const primary = i % 3 === 1;
          return (
            <article key={car.id} className={`car-card ${primary ? "is-primary" : ""}`}>
              <div className="img-wrap">
                <img
                  src={src}
                  alt={car.name}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
                  onError={(e) => {
                    if (e.currentTarget.src !== PLACEHOLDER_SVG) {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PLACEHOLDER_SVG;
                    }
                  }}
                />
              </div>

              <h3 className="car-title">{car.name}</h3>

              <div className="car-price">
                <span className="val">{fmtPrice(car.price_per_day, car.currency)}</span>
                <span className="per">/day</span>
              </div>

              <div className="specs">
                <span className="spec"><IcKm />{car.specs?.mileage || "4,000"}</span>
                <span className="spec"><IcAuto />{car.specs?.transmission || "Auto"}</span>
                <span className="spec"><IcUsers />{car.specs?.seats || 4} Person</span>
                <span className="spec"><IcFuel />{car.specs?.fuel_type || car.fuel || "Electric"}</span>
              </div>

              <button
                className="btn"
                aria-label={`Rent ${car.name}`}
                onClick={() => navigate(`/car/${car.slug}`, { state: { car } })}
              >
                Rent Now
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default CarsGrid;
