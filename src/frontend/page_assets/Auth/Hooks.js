import { useState } from "react";
import {
  registerUserWithEmail,
  loginUserWithEmail,
  loginUserWithGoogle
} from "../../../api/Auth/authService";

/*
*/
export function useAuth() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const submitAuth = async () => {
    setError("");

    // Validate email
    if (!email || !email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    // Validate password
    if (!password) {
      setError("Password is required");
      return;
    }

    if (!validatePassword(password)) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      if (isLoginMode) {
        const result = await loginUserWithEmail(email, password);
        if (!result) {
          setError("Invalid email or password");
          return;
        }
      } else {
        // Additional validation for sign up
        if (!confirmPassword) {
          setError("Please confirm your password");
          return;
        }

        if (password !== confirmPassword) {
          setError("Passwords do not match");
          return;
        }

        const result = await registerUserWithEmail(email, password);
        if (!result) {
          setError("Registration failed. Email may already be in use.");
          return;
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed. Please try again.");
    }
  };

  const googleAuth = async () => {
    try {
      await loginUserWithGoogle();
    } catch (err) {
      console.error(err);
      setError("Google login failed");
    }
  };

  return {
    isLoginMode,
    setIsLoginMode,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    submitAuth,
    googleAuth
  };
}
