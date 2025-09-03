import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getAllCars } from "../../lib/api";
import "./Checkout.css";

const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
  <rect width="100%" height="100%" fill="#f5f5f5"/>
  <g fill="none" stroke="#999" stroke-width="4">
    <rect x="60" y="140" width="480" height="140" rx="18"/>
    <circle cx="220" cy="320" r="34" fill="#ddd"/>
    <circle cx="380" cy="320" r="34" fill="#ddd"/>
  </g>
  <text x="50%" y="110" text-anchor="middle" font-family="Arial" font-size="22" fill="#777">Car image</text>
</svg>`);

async function fetchWikiThumbByTitle(title, signal) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "pageimages");
  url.searchParams.set("format", "json");
  url.searchParams.set("pithumbsize", "600");
  url.searchParams.set("origin", "*");
  url.searchParams.set("titles", title);
  const res = await fetch(url.toString(), { signal });
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data?.query?.pages || {};
  const page = Object.values(pages)[0];
  return page?.thumbnail?.source || null;
}

const imageCache = new Map();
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
      if (src) { imageCache.set(car.slug, src); return src; }
    } catch { break; }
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

export default function Checkout() {
  const { slug } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [car, setCar] = useState(state?.car || null);
  const [thumb, setThumb] = useState(state?.carImage || PLACEHOLDER_SVG);
  const [loading, setLoading] = useState(!state?.car);
  const abortRef = useRef(null);

  const [billing, setBilling] = useState({ name: "", phone: "", address: "", city: "" });
  const [pickup, setPickup]   = useState({ city: "", date: "", time: "" });
  const [dropoff, setDropoff] = useState({ city: "", date: "", time: "" });
  const [payMethod, setPayMethod] = useState("card");
  const [card, setCard] = useState({ number: "", holder: "", exp: "", cvc: "" });
  const [agreeMarketing, setAgreeMarketing] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [promo, setPromo] = useState("");
  const [discountPct, setDiscountPct] = useState(0);

  useEffect(() => {
    if (car) return;
    let mounted = true;
    setLoading(true);
    getAllCars()
      .then((list) => {
        if (!mounted) return;
        const c = list.find((x) => x.slug === slug);
        setCar(c || null);
      })
      .finally(() => setLoading(false));
    return () => { mounted = false; };
  }, [slug, car]);

  useEffect(() => {
    if (!car) return;
    if (thumb && thumb !== PLACEHOLDER_SVG) return;
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    (async () => {
      const src = await resolveCarImage(car, abortRef.current.signal);
      setThumb(src || PLACEHOLDER_SVG);
    })();
    return () => abortRef.current?.abort();
  }, [car]);

  // calc days / total
  const days = useMemo(() => {
    if (!pickup.date || !dropoff.date) return 1;
    const d1 = new Date(pickup.date);
    const d2 = new Date(dropoff.date);
    const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff || 1);
  }, [pickup.date, dropoff.date]);

  const perDay = Number(car?.price_per_day || 0);
  const subTotal = perDay * days;
  const discount = subTotal * (discountPct / 100);
  const tax = 0; 
  const total = Math.max(0, subTotal - discount + tax);

  const applyPromo = () => {
    const code = promo.trim().toUpperCase();
    if (code === "SAVE10") setDiscountPct(10);
    else if (code === "SAVE20") setDiscountPct(20);
    else setDiscountPct(0);
  };

const submit = (e) => {
  e.preventDefault();
  if (!agreeTerms) {
    alert("Please agree to terms & conditions.");
    return;
  }
  const bookingId = "BK" + Math.floor(Date.now() / 1000);

  navigate("/success", {
    state: {
      bookingId,
      car,
      total,
      days,
      pickup,
      dropoff,
    },
  });
};

  if (loading) return <div className="co-wrap"><div className="co-skel">Loading…</div></div>;
  if (!car) return <div className="co-wrap"><div className="co-empty">Car not found.</div></div>;

  return (
    <form className="co-wrap" onSubmit={submit}>
      <div className="co-grid">
        <div className="co-col">
          <section className="bw-card">
            <div className="sec-head">
              <h3>Billing Info</h3>
              <span className="step">Step 1 of 4</span>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Name</label>
                <input
                  value={billing.name}
                  onChange={(e) => setBilling({ ...billing, name: e.target.value })}
                  placeholder="Your name" />
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input
                  value={billing.phone}
                  onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                  placeholder="Phone number" />
              </div>
              <div className="field">
                <label>Address</label>
                <input
                  value={billing.address}
                  onChange={(e) => setBilling({ ...billing, address: e.target.value })}
                  placeholder="Address" />
              </div>
              <div className="field">
                <label>Town / City</label>
                <input
                  value={billing.city}
                  onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                  placeholder="Town/City" />
              </div>
            </div>
          </section>

          <section className="bw-card">
            <div className="sec-head">
              <h3>Rental Info</h3>
              <span className="step">Step 2 of 4</span>
            </div>

            <div className="subsec">
              <div className="sub-title">Pick - Up</div>
              <div className="grid-3">
                <div className="field">
                  <label>Location</label>
                  <input value={pickup.city} onChange={e=>setPickup({...pickup, city:e.target.value})} placeholder="Select your city" />
                </div>
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={pickup.date} onChange={e=>setPickup({...pickup, date:e.target.value})}/>
                </div>
                <div className="field">
                  <label>Time</label>
                  <input type="time" value={pickup.time} onChange={e=>setPickup({...pickup, time:e.target.value})}/>
                </div>
              </div>
            </div>

            <div className="subsec">
              <div className="sub-title">Drop - Off</div>
              <div className="grid-3">
                <div className="field">
                  <label>Location</label>
                  <input value={dropoff.city} onChange={e=>setDropoff({...dropoff, city:e.target.value})} placeholder="Select your city" />
                </div>
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={dropoff.date} onChange={e=>setDropoff({...dropoff, date:e.target.value})}/>
                </div>
                <div className="field">
                  <label>Time</label>
                  <input type="time" value={dropoff.time} onChange={e=>setDropoff({...dropoff, time:e.target.value})}/>
                </div>
              </div>
            </div>
          </section>

          <section className="bw-card">
            <div className="sec-head">
              <h3>Payment Method</h3>
              <span className="step">Step 3 of 4</span>
            </div>

            <div className="pay-box">
              <label className="radio">
                <input type="radio" name="pm" checked={payMethod==="card"} onChange={()=>setPayMethod("card")}/>
                <span>Credit Card</span>
              </label>

              {payMethod === "card" && (
                <div className="grid-2 mt-12">
                  <div className="field">
                    <label>Card Number</label>
                    <input value={card.number} onChange={e=>setCard({...card, number:e.target.value})} placeholder="0000 0000 0000 0000"/>
                  </div>
                  <div className="field">
                    <label>Expiration Date</label>
                    <input value={card.exp} onChange={e=>setCard({...card, exp:e.target.value})} placeholder="MM/YY"/>
                  </div>
                  <div className="field">
                    <label>Card Holder</label>
                    <input value={card.holder} onChange={e=>setCard({...card, holder:e.target.value})} placeholder="Name on card"/>
                  </div>
                  <div className="field">
                    <label>CVC</label>
                    <input value={card.cvc} onChange={e=>setCard({...card, cvc:e.target.value})} placeholder="CVC"/>
                  </div>
                </div>
              )}

              <label className="radio">
                <input type="radio" name="pm" checked={payMethod==="paypal"} onChange={()=>setPayMethod("paypal")}/>
                <span>PayPal</span>
              </label>

              <label className="radio">
                <input type="radio" name="pm" checked={payMethod==="bitcoin"} onChange={()=>setPayMethod("bitcoin")}/>
                <span>Bitcoin</span>
              </label>
            </div>
          </section>

          <section className="bw-card">
            <div className="sec-head">
              <h3>Confirmation</h3>
              <span className="step">Step 4 of 4</span>
            </div>
            <label className="check">
              <input type="checkbox" checked={agreeMarketing} onChange={e=>setAgreeMarketing(e.target.checked)}/>
              <span>I agree with sending Marketing and newsletter emails. No spam, promised!</span>
            </label>
            <label className="check">
              <input type="checkbox" required checked={agreeTerms} onChange={e=>setAgreeTerms(e.target.checked)}/>
              <span>I agree with our terms and conditions and privacy policy.</span>
            </label>
            <button type="submit" className="btn-primary">Rent Now</button>
            <div className="safe-note">All your data are safe. We use the newest security measures to protect your personal data.</div>
          </section>
        </div>

        <aside className="summary bw-card">
          <div className="sum-top">
            <div className="thumb"><img src={thumb} alt={car.name} /></div>
            <div className="sum-title">
              <div className="name">{car.name}</div>
              <div className="stars">★★★★☆ <span className="muted">440+ Reviewer</span></div>
            </div>
          </div>

          <div className="sum-lines">
            <div className="line"><span>Subtotal</span><b>{fmtPrice(subTotal, car.currency)}</b></div>
            <div className="line"><span>Tax</span><b>{fmtPrice(tax, car.currency)}</b></div>
            {discountPct > 0 && (
              <div className="line"><span>Discount ({discountPct}%)</span><b>-{fmtPrice(discount, car.currency)}</b></div>
            )}
          </div>

          <div className="promo">
            <input value={promo} onChange={(e)=>setPromo(e.target.value)} placeholder="Apply promo code"/>
            <button type="button" className="btn-ghost" onClick={applyPromo}>Apply now</button>
          </div>

          <div className="total">
            <span>Total Rental Price</span>
            <b>{fmtPrice(total, car.currency)}</b>
          </div>

          <div className="note">*Price may change depending on the length of the rental and the price of your rental car.</div>
        </aside>
      </div>
    </form>
  );
}
