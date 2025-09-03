import React from "react";
import "./HeroSection.css";
import BookingForm from "./BookingForm";
import carImage from "../../assets/car-hero.png"; 

const HeroSection = () => {
  return (
    <section className="hero-section">
      <header className="hero-header">
        <h1>Discover the world on wheels</h1>
        <p>with our car rental service</p>
      </header>
      <div className="car-image1">
        <img src={carImage} alt="Car" />
      </div>
      <BookingForm />
    </section>
  );
};

export default HeroSection;
