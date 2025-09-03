import React from "react";
import Header from "../../components/Header/Header";
import HeroSection from "../../components/HeroSection/HeroSection";
import CatalogSection from "../../components/Catalog/CatalogSection";
import "./Home.css";

const Home = () => {
  return (
    <>
      <Header />
      <HeroSection />

      <main className="container">
        <CatalogSection /> {/* هنا هتظهر Rent by Brands / Body type */}
      </main>
    </>
  );
};

export default Home;
