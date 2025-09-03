import React, { useState } from "react";
import BrandGrid from "./BrandGrid";
import BodyTypeGrid from "./BodyTypeGrid";
import CarsGrid from "./CarsGrid";
import "./Catalog.css";

const CatalogSection = () => {
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedBodyType, setSelectedBodyType] = useState("");

  const toggleBrand = (name) =>
    setSelectedBrand((prev) => (prev === name ? "" : name));
  const toggleType = (name) =>
    setSelectedBodyType((prev) => (prev === name ? "" : name));

  const clearAll = () => {
    setSelectedBrand("");
    setSelectedBodyType("");
  };

  return (
    <section className="catalog-section">
      <div className="catalog-toolbar">
        <div className="chips">
          {selectedBrand && (
            <button type="button" className="chip active" onClick={() => setSelectedBrand("")}>
              Brand: {selectedBrand} ✕
            </button>
          )}
          {selectedBodyType && (
            <button type="button" className="chip active" onClick={() => setSelectedBodyType("")}>
              Type: {selectedBodyType} ✕
            </button>
          )}
          {(selectedBrand || selectedBodyType) && (
            <button type="button" className="chip" onClick={clearAll}>
              Clear all
            </button>
          )}
        </div>
      </div>

      <BrandGrid selectedBrand={selectedBrand} onSelect={toggleBrand} />
      <BodyTypeGrid selectedBodyType={selectedBodyType} onSelect={toggleType} />

      <CarsGrid selectedBrand={selectedBrand} selectedBodyType={selectedBodyType} />
    </section>
  );
};

export default CatalogSection;