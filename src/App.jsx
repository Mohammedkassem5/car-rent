import './App.css'
import { HashRouter as Router, Routes, Route } from 'react-router-dom';

import Register from "./Pages/Register/Register";
import Login from "./Pages/Login/Login";
import Home from "./Pages/Home/Home";
import CarDetails from './Pages/CarDetails/CarDetails';
import Checkout from './Pages/Checkout/Checkout';
import Success from './Pages/Success/Success';  

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/car/:slug" element={<CarDetails/>} />

        <Route path="/checkout" element={<Checkout />} />
        <Route path="/checkout/:slug" element={<Checkout />} />
             <Route path="/success" element={<Success />} />
      </Routes>
    </Router>
  );
}

export default App;



//json-server --watch db.json --port 4000
