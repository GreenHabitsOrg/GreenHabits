import { useState } from "react";
import {
  registerUserWithEmail,
  loginUserWithEmail,
  loginUserWithGoogle
} from "../../../api/Auth/authService";

export function useAuth() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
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
          return null;
        }
        return result;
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

        if(!displayName || displayName.trim().length < 2 || displayName.trim().length > 8) {
          setError("Display name must be between 2 and 8 characters");
          return;
        }

        const result = await registerUserWithEmail(email, password, displayName);
        if (!result) {
          setError("Registration failed. Email may already be in use.");
          return null;
        }
        return result;
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed. Please try again.");
      return null;
    }
  };

  const googleAuth = async () => {
    try {
      const user = await loginUserWithGoogle();
      return user;
    } catch (err) {
      console.error(err);
      setError("Google login failed");
      return null;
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
    displayName,
    setDisplayName, 
    error,
    submitAuth,
    loginUserWithGoogle: googleAuth
  };
}
