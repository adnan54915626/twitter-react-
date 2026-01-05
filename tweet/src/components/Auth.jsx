import { useState, useEffect } from "react";
import {
  registerWithEmail,
  loginWithEmail,
  signInWithGoogle,
  auth,
} from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";

// ✅ Import Material UI Components & Icons
import { Box, TextField, Button, Typography, Divider } from "@mui/material";
import {
  Google as GoogleIcon,
  Twitter as TwitterIcon,
} from "@mui/icons-material";

const Auth = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  // ✅ Redirect user to Home page after login
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || (isRegistering && !name)) {
      setError("❌ All fields are required.");
      return;
    }

    try {
      if (isRegistering) {
        await registerWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err) {
      setError(`❌ ${err.message}`);
    }
  };

  return (
    <Box className="auth-container">
      <Box className="auth-card">
        {/* ✅ Twitter Logo Using Material UI */}
        <TwitterIcon
          className="twitter-logo"
          fontSize="large"
          color="primary"
        />

        <Typography variant="h5" className="auth-title">
          {isRegistering ? "Create Your Account" : "Sign in to Twitter"}
        </Typography>

        {error && <Typography className="error-message">{error}</Typography>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegistering && (
            <TextField
              label="Full Name"
              variant="outlined"
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="auth-input"
            />
          )}
          <TextField
            label="Email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="auth-input"
          />
          <TextField
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="auth-input"
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            className="auth-btn"
          >
            {isRegistering ? "Sign Up" : "Sign In"}
          </Button>
        </form>

        <Divider className="divider">OR</Divider>

        {/* ✅ Google Sign-In Button with Material UI Icon */}
        <Button
          onClick={signInWithGoogle}
          variant="outlined"
          fullWidth
          className="google-btn"
          startIcon={<GoogleIcon />}
        >
          Sign in with Google
        </Button>

        <Typography className="auth-toggle">
          {isRegistering
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <span
            onClick={() => setIsRegistering(!isRegistering)}
            className="toggle-link"
          >
            {isRegistering ? "Sign In" : "Sign Up"}
          </span>
        </Typography>
      </Box>
    </Box>
  );
};

export default Auth;
