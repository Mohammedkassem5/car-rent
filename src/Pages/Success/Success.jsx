import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Success.css";

const fmtPrice = (n, cur = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: cur || "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n || 0));

export default function Success() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const car = state?.car || null;
  const total = state?.total ?? 0;
  const days = state?.days ?? 1;
  const pickup = state?.pickup || {};
  const dropoff = state?.dropoff || {};
  const bookingId = useMemo(
    () => state?.bookingId || "BK" + Date.now(),
    [state]
  );

  return (
    <div className="suc-wrap">
      <div className="suc-card bw-card">
        <div className="icon-check" aria-hidden="true">✓</div>
        <h1>Booking Confirmed</h1>
        <p className="muted">Your booking has been placed successfully.</p>

        <div className="suc-grid">
          <div className="item"><span>Booking ID</span><b>{bookingId}</b></div>
          <div className="item"><span>Car</span><b>{car ? car.name : "-"}</b></div>
          <div className="item">
            <span>Pick-Up</span>
            <b>{pickup.city || "-"} {pickup.date || ""} {pickup.time || ""}</b>
          </div>
          <div className="item">
            <span>Drop-Off</span>
            <b>{dropoff.city || "-"} {dropoff.date || ""} {dropoff.time || ""}</b>
          </div>
          <div className="item"><span>Days</span><b>{days}</b></div>
          <div className="item"><span>Total</span><b>{fmtPrice(total, car?.currency)}</b></div>
        </div>

        <div className="suc-actions">
          <button className="btn-primary" onClick={() => window.print()}>
            Download receipt
          </button>
          <button className="btn-ghost" onClick={() => navigate("/home")}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
