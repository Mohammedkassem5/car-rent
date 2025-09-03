import React, { useState } from 'react';
import './Login.css';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!validateEmail(form.email)) {
      toast.error('Invalid email format');
      return;
    }

    if (!agreeTerms) {
      toast.error('You must accept the Terms and Privacy Policy');
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, form.email, form.password);
      const user = userCredential.user;
      toast.success(`Welcome ${user.email}`);
      setForm({ email: '', password: '' });
      setAgreeTerms(false);
      navigate('/home');
    } catch (err) {
      toast.error('Invalid email or password');
    }
  };

  return (
    <div className="login-page">
      <ToastContainer />
      <div className="left-panel">
        <h1>Welcome to</h1>
        <p>Car Rental Platform</p>
      </div>

      <div className="right-panel">
        <form onSubmit={handleSubmit} className="login-form">
          <h2>Login</h2>

          <input
            type="email"
            name="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <span onClick={() => setShowPassword(!showPassword)} className="eye-icon">
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </span>
          </div>

          <div className="terms">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />
            <span>
              By signing in you accept the <a href="#">Terms of Service</a> and{' '}
              <a href="#">Privacy Policy</a>
            </span>
          </div>

          <button type="submit">Login</button>

          <p className="register-link">
            Don't have an account? <a href="/register">Sign up</a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
