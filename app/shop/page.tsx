import { getProducts } from "@/lib/data";

export const revalidate = 600;
export const metadata = { title: "Shop" };

const ShoeMark = () => (
  <svg viewBox="0 0 120 60" width="60%" aria-hidden="true">
    <path d="M8 44 C8 30 18 22 30 20 L52 12 C60 10 66 14 70 22 L78 34 C88 36 104 38 110 44 L112 50 L8 50 Z" fill="#4b1d6b" />
    <path d="M8 50 L112 50" stroke="#c8102e" strokeWidth="5" />
    <path d="M40 22 L58 32 M46 18 L62 28" stroke="#f2b705" strokeWidth="3" />
  </svg>
);

export default async function Shop() {
  const products = await getProducts();
  const cats = [...new Set(products.map((p) => p.category ?? "Gear"))];
  return (
    <div className="wrap page">
      <h1>Shop</h1>
      <p className="lede">Gear we&apos;d point a teammate to, built for girls and women who wrestle. Prices and stock are on each store&apos;s site.</p>
      <p className="disclose">Some links are affiliate links. If you buy through one, this site may earn a small commission at no extra cost to you.</p>
      {cats.map((c) => (
        <section key={c} style={{ marginTop: 32 }}>
          <h2>{c}</h2>
          <div className="grid-3">
            {products.filter((p) => (p.category ?? "Gear") === c).map((p) => (
              <article className="product" key={p.url}>
                <div className="shoes">{p.image_url ? <img src={p.image_url} alt="" /> : <ShoeMark />}</div>
                <span className="brandname">{p.brand}</span>
                <h3>{p.name}</h3>
                {p.blurb && <p>{p.blurb}</p>}
                {p.price_text && <p><strong>{p.price_text}</strong></p>}
                <a className="btn" href={p.url} target="_blank" rel="sponsored noopener">View at {p.retailer}</a>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
