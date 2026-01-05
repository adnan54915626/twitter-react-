import { useEffect } from "react";
import { signInWithGoogle, auth } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css"; 

const Login = () => {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  // Redirect user to Home page after login
  useEffect(() => {
    if (user) {
      navigate("/"); // Redirect to Home
    }
  }, [user, navigate]);

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Sign in to X</h1>
        <button onClick={signInWithGoogle} className="google-btn">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Google_%22G%22_Logo.svg/512px-Google_%22G%22_Logo.svg.png" 
               alt="Google" 
               className="google-logo" />
          Sign in with Google 
        </button>
        <p className="login-footer">Don't have an account? <a href="#">Sign up</a></p>
      </div>
    </div>
  );
};

export default Login;
