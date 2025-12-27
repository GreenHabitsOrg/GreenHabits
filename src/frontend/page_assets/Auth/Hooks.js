import { useState } from "react";
import {
  registerUserWithEmail,
  loginUserWithEmail,
  loginUserWithGoogle
} from "../../../api/Auth/authService";

export function useAuth() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const submitAuth = async () => {
    setError("");

    try {
      if (isLoginMode) {
        await loginUserWithEmail(email, password);
      } else {
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          return;
        }
        await registerUserWithEmail(email, password);
      }
    } catch (err) {
      console.error(err);
      setError("Authentication failed");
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
