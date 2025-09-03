const memCache = new Map();

async function wikiThumbByQuery(query, size = 800) {
  const url =
    "https://en.wikipedia.org/w/api.php" +
    `?action=query&format=json&origin=*` +
    `&prop=pageimages|pageterms&piprop=thumbnail&pithumbsize=${size}` +
    `&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=1`;

  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data?.query?.pages;
  if (!pages) return null;

  const page = Object.values(pages)[0];
  const thumb = page?.thumbnail?.source;
  return thumb || null; 
}

export async function getCarWikiImage(car, size = 800) {
  const key = `${car.brand}|${car.model}|${car.year}|${size}`;
  if (memCache.has(key)) return memCache.get(key);

  const q1 = `${car.brand} ${car.model} ${car.year}`;
  const q2 = `${car.brand} ${car.model} car`;
  const q3 = `${car.brand} ${car.model} ${car.variant || ""}`.trim();

  const img =
    (await wikiThumbByQuery(q1, size)) ||
    (await wikiThumbByQuery(q2, size)) ||
    (await wikiThumbByQuery(q3, size)) ||
    null;

  memCache.set(key, img);
  return img;
}
