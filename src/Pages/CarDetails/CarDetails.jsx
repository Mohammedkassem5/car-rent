import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getAllCars } from "../../lib/api";
import "./CarDetails.css";

const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
  <rect width="100%" height="100%" fill="#f5f5f5"/>
  <g fill="none" stroke="#999" stroke-width="5">
    <rect x="80" y="280" width="1040" height="260" rx="24"/>
    <circle cx="360" cy="580" r="56" fill="#ddd"/>
    <circle cx="840" cy="580" r="56" fill="#ddd"/>
  </g>
  <text x="50%" y="220" text-anchor="middle" font-family="Arial" font-size="36" fill="#777">Car image</text>
</svg>`);

const imageCache = new Map();

async function fetchWikiThumbByTitle(title, signal) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("format", "json");
  url.searchParams.set("pithumbsize", "1200");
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
  if (!car) return PLACEHOLDER_SVG;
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

export default function CarDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location;
  const [car, setCar] = useState(state?.car || null);
  const [mainImg, setMainImg] = useState(PLACEHOLDER_SVG);
  const [thumbs, setThumbs] = useState([PLACEHOLDER_SVG, PLACEHOLDER_SVG, PLACEHOLDER_SVG]);
  const [loading, setLoading] = useState(!state?.car);
  const abortRef = useRef(null);

  useEffect(() => {
    if (car) return;
    let mounted = true;
    setLoading(true);
    getAllCars()
      .then((list) => {
        if (!mounted) return;
        setCar(list.find((c) => c.slug === slug) || null);
      })
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [slug, car]);

  useEffect(() => {
    if (!car) return;
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    (async () => {
      const src = await resolveCarImage(car, abortRef.current.signal);
      setMainImg(src);
      setThumbs([src, src, src]);
    })();
    return () => abortRef.current?.abort();
  }, [car]);

  const specs = useMemo(
    () => ({
      type: car?.body_type || "Car",
      steering: car?.specs?.transmission || "Manual",
      fuel: car?.specs?.fuel_type || car?.fuel || "Gasoline",
      capacity: (car?.specs?.seats || 2) + " Person",
      tank: car?.specs?.tank || "70L",
    }),
    [car]
  );

  if (loading)
    return (
      <div className="details-wrap">
        <div className="details-skel">Loading…</div>
      </div>
    );

  if (!car)
    return (
      <div className="details-wrap">
        <div className="details-empty">
          Car not found.{" "}
          <button className="btn bw" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>
    );

  const goReserve = () =>
    navigate("/reserve", {
      state: { car, from: location.pathname },
    });

  return (
    <div className="details-wrap">
      <div className="details-grid">
        <div className="gallery bw-card">
          <div className="hero">
            <img src={mainImg} alt={car.name} />
          </div>
          <div className="thumbs">
            {thumbs.map((t, i) => (
              <button
                key={i}
                className={`thumb ${t === mainImg ? "is-active" : ""}`}
                onClick={() => setMainImg(t)}
              >
                <img src={t} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="info bw-card">
          <div className="title-row">
            <h1 className="ttl">{car.name}</h1>
            <button className="fav" aria-label="Save">
              ♥
            </button>
          </div>

          <div className="rating">
            ★★★★☆ <span className="muted">440+ Reviewer</span>
          </div>
          <p className="desc">
            {car.description ||
              `${car.brand} ${car.model} ${car.year} is known for performance and comfort.`}
          </p>

          <div className="specs-grid">
            <div className="spec">
              <span className="muted">Type</span>
              <b>{specs.type}</b>
            </div>
            <div className="spec">
              <span className="muted">Steering</span>
              <b>{specs.steering}</b>
            </div>
            <div className="spec">
              <span className="muted">Fuel</span>
              <b>{specs.fuel}</b>
            </div>
            <div className="spec">
              <span className="muted">Capacity</span>
              <b>{specs.capacity}</b>
            </div>
            <div className="spec">
              <span className="muted">Tank</span>
              <b>{specs.tank}</b>
            </div>
          </div>

          <div className="buy-row">
            <div className="price">
              <span className="big">{fmtPrice(car.price_per_day, car.currency)}</span>
              <span className="per">/day</span>
            </div>
     <button
  className="btn bw"
   onClick={() =>
     navigate(`/checkout/${car.slug}`, { state: { car, carImage: mainImg } })
   }
 >
   Rent Now
 </button>
          </div>
        </div>
      </div>

      <div className="reviews bw-card">
        <div className="rv-head">
          <h3>Reviews</h3>
          <span className="badge">13</span>
        </div>
        <div className="rv-item">
          <div className="avatar" />
          <div className="rv-body">
            <div className="rv-title">
              Alex Stanton <span className="muted">21 July 2022</span>
            </div>
            <div className="rv-stars">★★★★★</div>
            <p className="rv-text">Great service and friendly staff. Wide variety of cars.</p>
          </div>
        </div>
        <div className="rv-item">
          <div className="avatar" />
          <div className="rv-body">
            <div className="rv-title">
              Skylar Dias <span className="muted">20 July 2022</span>
            </div>
            <div className="rv-stars">★★★★☆</div>
            <p className="rv-text">Good prices and comfortable facilities.</p>
          </div>
        </div>
        <div className="rv-footer">
          <button className="link">Show All ▾</button>
        </div>
      </div>
    </div>
  );
}
