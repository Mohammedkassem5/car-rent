import React, { useState } from 'react';
import './Header.css';
import { FiMenu, FiX } from 'react-icons/fi';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="header">
      <div className="logo">LUX<span>EDRIVE</span></div>

      <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
        <a href="/" className="auth-btn">Login / Register</a>
      </nav>

      <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <FiX /> : <FiMenu />}
      </div>
    </header>
  );
};

export default Header;
