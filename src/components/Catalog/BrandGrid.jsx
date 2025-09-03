import React, { useEffect, useState } from "react";
import { getBrands } from "../../lib/api";
import "./Catalog.css";

const BrandGrid = ({ activeBrand, onSelect }) => {
  const [brands, setBrands] = useState([]);

  useEffect(() => { getBrands().then(setBrands); }, []);

  return (
    <section className="section">
      <div className="section-header">
        <h3 className="section-title">Rent by Brands</h3>
      </div>

      <div className="catalog-grid">
        {brands.map((b) => (
          <button
            key={b.id}
            className={`catalog-card ${activeBrand === b.name ? "is-active" : ""}`}
            onClick={() => onSelect && onSelect(b.name)}
            aria-pressed={activeBrand === b.name}
          >
            <img className="logo" src={b.logo} alt={b.name} />
            <div className="name">{b.name}</div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default BrandGrid;
