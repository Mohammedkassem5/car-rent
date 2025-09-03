import React, { useState } from 'react';
import './Register.css';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { Toaster, toast } from 'react-hot-toast';

const getPasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  if (strength <= 1) return { level: "Weak", value: 33 };
  if (strength === 2 || strength === 3) return { level: "Medium", value: 66 };
  return { level: "Strong", value: 100 };
};

const Register = () => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [passwordStrength, setPasswordStrength] = useState({ level: '', value: 0 });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "password") {
      const strength = getPasswordStrength(value);
      setPasswordStrength(strength);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (passwordStrength.level !== "Strong") {
      toast.error("Password must be strong to register.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      const user = userCredential.user;
      toast.success("Registration successful!");
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      setPasswordStrength({ level: '', value: 0 });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getBarColor = () => {
    if (passwordStrength.level === "Weak") return "red";
    if (passwordStrength.level === "Medium") return "orange";
    if (passwordStrength.level === "Strong") return "green";
    return "transparent";
  };

  return (
    <div className="register-page">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="left-panel">
        <h1>Welcome to</h1>
        <p>Car Rental Platform</p>
      </div>

      <div className="right-panel">
        <form onSubmit={handleSubmit} className="register-form">
          <h2>Sign Up</h2>

          <div className="name-fields">
            <input type="text" name="firstName" placeholder="First Name" value={form.firstName} onChange={handleChange} required />
            <input type="text" name="lastName" placeholder="Last Name" value={form.lastName} onChange={handleChange} required />
          </div>

          <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁"}
            </span>
          </div>

          {form.password && (
            <div className="password-strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${passwordStrength.value}%`,
                  backgroundColor: getBarColor(),
                }}
              ></div>
            </div>
          )}

          <div className="password-field">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁"}
            </span>
          </div>

          <div className="terms">
            <input type="checkbox" required />
            <span>By signing up you accept the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a></span>
          </div>

          <button type="submit">Sign up</button>

          <p className="login-link">Already have an account? <a href="/">Login</a></p>
        </form>
      </div>
    </div>
  );
};

export default Register;
