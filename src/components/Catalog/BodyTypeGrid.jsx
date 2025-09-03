import React, { useEffect, useState } from "react";
import { getBodyTypes } from "../../lib/api";
import "./Catalog.css";

const BodyTypeGrid = ({ activeBodyType, onSelect }) => {
  const [types, setTypes] = useState([]);

  useEffect(() => { getBodyTypes().then(setTypes); }, []);

  return (
    <section className="section">
      <div className="section-header">
        <h3 className="section-title">Rent by body type</h3>
      </div>

      <div className="catalog-grid">
        {types.map((t) => (
          <button
            key={t.id}
            className={`catalog-card ${activeBodyType === t.name ? "is-active" : ""}`}
            onClick={() => onSelect && onSelect(t.name)}
            aria-pressed={activeBodyType === t.name}
          >
            <img className="icon" src={t.icon} alt={t.name} />
            <div className="name">{t.name}</div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default BodyTypeGrid;
