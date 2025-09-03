import React, { useEffect, useState } from "react";
import "./BookingForm.css";

const BookingForm = () => {
  const [countries, setCountries] = useState([]);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState([]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch("https://restcountries.com/v3.1/all?fields=name");
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("Invalid data format");

        const countryNames = data
          .map((country) => country?.name?.common)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b));
        setCountries(countryNames);
      } catch (error) {
        console.error("Failed to fetch countries", error);
      }
    };

    fetchCountries();
  }, []);

  const handlePickupChange = (e) => {
    const value = e.target.value;
    setPickup(value);
    setPickupSuggestions(
      value
        ? countries.filter((c) => c.toLowerCase().startsWith(value.toLowerCase())).slice(0, 8)
        : []
    );
  };

  const handleDropoffChange = (e) => {
    const value = e.target.value;
    setDropoff(value);
    setDropoffSuggestions(
      value
        ? countries.filter((c) => c.toLowerCase().startsWith(value.toLowerCase())).slice(0, 8)
        : []
    );
  };

  const handleSelectPickup = (country) => {
    setPickup(country);
    setPickupSuggestions([]);
  };

  const handleSelectDropoff = (country) => {
    setDropoff(country);
    setDropoffSuggestions([]);
  };

  return (
    <div className="booking-form">
      <div className="autocomplete-container">
        <input
          type="text"
          placeholder="Pickup location"
          value={pickup}
          onChange={handlePickupChange}
          aria-label="Pickup location"
          autoComplete="off"
        />
        {pickupSuggestions.length > 0 && (
          <ul className="suggestions-list">
            {pickupSuggestions.map((country, index) => (
              <li key={index} onClick={() => handleSelectPickup(country)} tabIndex={0}>
                {country}
              </li>
            ))}
          </ul>
        )}
      </div>

      <input className="date-input" type="date" aria-label="Pickup date" />

      <div className="autocomplete-container">
        <input
          type="text"
          placeholder="Drop-off location"
          value={dropoff}
          onChange={handleDropoffChange}
          aria-label="Drop-off location"
          autoComplete="off"
        />
        {dropoffSuggestions.length > 0 && (
          <ul className="suggestions-list">
            {dropoffSuggestions.map((country, index) => (
              <li key={index} onClick={() => handleSelectDropoff(country)} tabIndex={0}>
                {country}
              </li>
            ))}
          </ul>
        )}
      </div>

      <input className="date-input" type="date" aria-label="Drop-off date" />

      <button type="button">Find a Vehicle</button>
    </div>
  );
};

export default BookingForm;
