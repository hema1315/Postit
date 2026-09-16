import React, { useEffect, useState, useContext } from "react";
import "./Navbar.css";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import axios from "axios";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material/styles";
import { context } from "../../contexts/postcont";
import { Link, useLocation } from "react-router-dom";
import Alert from "@mui/material/Alert";
import { Isdark } from "../../contexts/isdark";
import { MdOutlineLightMode, MdDarkMode } from "react-icons/md";
import { FaBars, FaTimes, FaCheckCircle } from "react-icons/fa";
import placeholder from "../../Portrait_Placeholder.png";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

export default function Nav() {
  const location = useLocation();
  let { reload, setreload } = useContext(context);
  let [message, setmessage] = useState("");
  let [color, setcolor] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  let url = "https://tarmeezacademy.com/api/v1";
  let { isdark, setisdark } = useContext(Isdark);
  let [mobileOpen, setMobileOpen] = useState(false);
  let [regFileName, setRegFileName] = useState("");

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return localStorage.user ? JSON.parse(localStorage.user) : null;
    } catch (e) {
      return null;
    }
  });

  let [loginput, setloginput] = useState({ username: "", password: "" });
  let [reginput, setreginput] = useState({
    username: "",
    password: "",
    profile: "",
    name: "",
  });

  const [regopen, setregOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [isRegLoading, setIsRegLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [regError, setRegError] = useState("");

  useEffect(() => {
    try {
      setCurrentUser(localStorage.user ? JSON.parse(localStorage.user) : null);
    } catch (e) {
      setCurrentUser(null);
    }
  }, [reload]);

  useEffect(() => {
    const isDarkTheme = isdark === "#121212" || isdark === "dark";
    if (isDarkTheme) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
    }
    localStorage.setItem("theme", isdark);
  }, [isdark]);

  function triggerAlert(msg, severity) {
    setmessage(msg);
    setcolor(severity);
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
    }, 3500);
  }

  function handleCloseLogin() {
    setOpen(false);
    setLoginError("");
    setloginput({ username: "", password: "" });
  }

  function handleCloseReg() {
    setregOpen(false);
    setRegError("");
    setRegFileName("");
    setreginput({ username: "", name: "", password: "", profile: "" });
  }

  function switchToRegister() {
    handleCloseLogin();
    setregOpen(true);
  }

  function switchToLogin() {
    handleCloseReg();
    setOpen(true);
  }

  function handlesurelogin(e) {
    if (e && e.preventDefault) e.preventDefault();
    setLoginError("");

    const username = loginput.username.trim();
    const password = loginput.password.trim();

    if (!username || !password) {
      const err = "Please enter both username and password";
      setLoginError(err);
      triggerAlert(err, "error");
      return;
    }

    setIsLoginLoading(true);

    axios
      .post(`${url}/login`, {
        username: username,
        password: password,
      })
      .then((response) => {
        const token = response.data.token;
        const user = response.data.user;
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.token = token;
        localStorage.user = JSON.stringify(user);
        setCurrentUser(user);
        handleCloseLogin();
        setreload(!reload);
        triggerAlert("Logged in successfully", "success");
      })
      .catch((error) => {
        let err = "Login failed";
        if (error.response?.data?.errors) {
          err = Object.values(error.response.data.errors).flat().join(" - ");
        } else if (error.response?.data?.message) {
          err = typeof error.response.data.message === "string"
            ? error.response.data.message
            : "Invalid credentials";
        }
        setLoginError(err);
        triggerAlert(err, "error");
      })
      .finally(() => {
        setIsLoginLoading(false);
      });
  }

  function handlelogin() {
    setMobileOpen(false);
    setLoginError("");
    setOpen(true);
  }

  function handlelogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete localStorage.token;
    delete localStorage.user;
    setCurrentUser(null);
    setMobileOpen(false);
    setreload(!reload);
    triggerAlert("Logged out successfully", "success");
  }

  function handlesurereg(e) {
    if (e && e.preventDefault) e.preventDefault();
    setRegError("");

    const username = reginput.username.trim();
    const name = reginput.name.trim();
    const password = reginput.password.trim();

    if (!username || !password || !name) {
      const err = "Please enter username, full name, and password";
      setRegError(err);
      triggerAlert(err, "error");
      return;
    }

    setIsRegLoading(true);

    let formData = new FormData();
    formData.append("username", username);
    formData.append("name", name);
    formData.append("password", password);
    if (reginput.profile && reginput.profile[0]) {
      formData.append("image", reginput.profile[0]);
    }

    axios
      .post(`${url}/register`, formData)
      .then((response) => {
        const token = response.data.token;
        const user = response.data.user;
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.token = token;
        localStorage.user = JSON.stringify(user);
        setCurrentUser(user);
        handleCloseReg();
        setreload(!reload);
        triggerAlert("Account registered successfully", "success");
      })
      .catch((error) => {
        let err = "Registration failed";
        if (error.response?.data?.errors) {
          err = Object.values(error.response.data.errors).flat().join(" - ");
        } else if (error.response?.data?.message) {
          err = typeof error.response.data.message === "string"
            ? error.response.data.message
            : "Could not create account";
        }
        setRegError(err);
        triggerAlert(err, "error");
      })
      .finally(() => {
        setIsRegLoading(false);
      });
  }

  function handlereg() {
    setMobileOpen(false);
    setRegError("");
    setregOpen(true);
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  const isDarkMode = isdark === "#121212" || isdark === "dark";

  function toggleTheme() {
    setisdark(isDarkMode ? "#f0ecff" : "#121212");
  }

  const profileLink = currentUser ? `/profile/${currentUser.id}` : "";
  const profileImg = currentUser?.profile_image;
  const username = currentUser?.username;

  return (
    <>
      {showAlert && (
        <div className="custom-toast-container">
          <Alert variant="filled" className="alert" severity={color}>
            {message}
          </Alert>
        </div>
      )}

      <Dialog
        open={open}
        onClose={handleCloseLogin}
        classes={{ paper: "dialog-paper" }}
        fullWidth
        maxWidth="xs"
      >
        <form onSubmit={handlesurelogin} noValidate>
          <DialogTitle>Login</DialogTitle>
          <DialogContent className="dialog-content">
            {loginError && (
              <div className="dialog-inline-error">{loginError}</div>
            )}
            <TextField
              fullWidth
              label="Username"
              variant="filled"
              value={loginput.username}
              onChange={(e) => {
                setloginput({ ...loginput, username: e.target.value });
                if (loginError) setLoginError("");
              }}
              className="dialog-textfield"
              autoComplete="username"
              disabled={isLoginLoading}
              autoFocus
            />
            <TextField
              fullWidth
              value={loginput.password}
              label="Password"
              type="password"
              variant="filled"
              onChange={(e) => {
                setloginput({ ...loginput, password: e.target.value });
                if (loginError) setLoginError("");
              }}
              className="dialog-textfield"
              autoComplete="current-password"
              disabled={isLoginLoading}
            />
            <div className="dialog-switch-prompt">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={switchToRegister}
                className="dialog-switch-btn"
                disabled={isLoginLoading}
              >
                Register
              </button>
            </div>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleCloseLogin}
              className="dialog-btn-cancel"
              disabled={isLoginLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="dialog-btn-submit"
              disabled={isLoginLoading}
            >
              {isLoginLoading ? (
                <>
                  <CircularProgress size={18} color="inherit" style={{ marginRight: 8 }} />
                  <span>Logging in...</span>
                </>
              ) : (
                "Login"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={regopen}
        onClose={handleCloseReg}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "dialog-paper" }}
      >
        <form onSubmit={handlesurereg} noValidate>
          <DialogTitle>Register</DialogTitle>
          <DialogContent className="dialog-content">
            {regError && (
              <div className="dialog-inline-error">{regError}</div>
            )}
            <TextField
              fullWidth
              label="Username"
              variant="filled"
              value={reginput.username}
              onChange={(e) => {
                setreginput({ ...reginput, username: e.target.value });
                if (regError) setRegError("");
              }}
              className="dialog-textfield"
              disabled={isRegLoading}
              autoFocus
            />
            <TextField
              fullWidth
              label="Full Name"
              variant="filled"
              value={reginput.name}
              onChange={(e) => {
                setreginput({ ...reginput, name: e.target.value });
                if (regError) setRegError("");
              }}
              className="dialog-textfield"
              disabled={isRegLoading}
            />
            <TextField
              fullWidth
              value={reginput.password}
              label="Password"
              type="password"
              variant="filled"
              onChange={(e) => {
                setreginput({ ...reginput, password: e.target.value });
                if (regError) setRegError("");
              }}
              className="dialog-textfield"
              disabled={isRegLoading}
            />
            <Button
              fullWidth
              component="label"
              variant="outlined"
              className="dialog-upload-btn"
              disabled={isRegLoading}
            >
              {regFileName ? (
                <>
                  <FaCheckCircle style={{ color: "var(--success)" }} />
                  <span>{regFileName}</span>
                </>
              ) : (
                <>
                  <CloudUploadIcon />
                  <span>Profile Photo (optional)</span>
                </>
              )}
              <VisuallyHiddenInput
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files[0];
                  if (file) {
                    setRegFileName(file.name);
                    setreginput({ ...reginput, profile: event.target.files });
                  }
                }}
              />
            </Button>
            <div className="dialog-switch-prompt">
              Already have an account?{" "}
              <button
                type="button"
                onClick={switchToLogin}
                className="dialog-switch-btn"
                disabled={isRegLoading}
              >
                Log In
              </button>
            </div>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleCloseReg}
              className="dialog-btn-cancel"
              disabled={isRegLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="dialog-btn-submit"
              disabled={isRegLoading}
            >
              {isRegLoading ? (
                <>
                  <CircularProgress size={18} color="inherit" style={{ marginRight: 8 }} />
                  <span>Registering...</span>
                </>
              ) : (
                "Register"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <header className="navbar-wrapper">
        <div className="navbar-inner">
          <div className="navbar-left">
            <Link to="/" className="navbar-brand">
              Postit
            </Link>

            <nav className="navbar-links">
              <Link
                className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
                to="/"
              >
                Feed
              </Link>
              {currentUser && (
                <Link
                  className={`nav-link ${location.pathname.startsWith("/profile") ? "active" : ""}`}
                  to={profileLink}
                >
                  Profile
                </Link>
              )}
            </nav>
          </div>

          <div className="navbar-right">
            {currentUser && (
              <Link
                to={profileLink}
                className="navbar-user-chip"
                title="View Profile"
              >
                <img
                  src={
                    profileImg && typeof profileImg === "string" && profileImg.length > 5
                      ? profileImg
                      : placeholder
                  }
                  className="navbar-avatar"
                  alt={username || "User"}
                  onError={(e) => {
                    e.target.src = placeholder;
                  }}
                />
                <span className="navbar-username">{username}</span>
              </Link>
            )}

            {!currentUser ? (
              <div className="navbar-auth-group">
                <button
                  className="navbar-btn navbar-btn-ghost"
                  onClick={handlelogin}
                >
                  Log In
                </button>
                <button
                  className="navbar-btn navbar-btn-primary"
                  onClick={handlereg}
                >
                  Register
                </button>
              </div>
            ) : (
              <button
                className="navbar-btn navbar-btn-danger"
                onClick={handlelogout}
              >
                Log Out
              </button>
            )}

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={isDarkMode ? "Light Mode" : "Dark Mode"}
              aria-label="Toggle theme"
            >
              {isDarkMode ? <MdOutlineLightMode /> : <MdDarkMode />}
            </button>

            <button
              className="navbar-toggler-custom"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        <div className={`navbar-mobile-menu ${mobileOpen ? "open" : ""}`}>
          <div className="mobile-menu-links">
            <Link
              className={`mobile-nav-link ${location.pathname === "/" ? "active" : ""}`}
              to="/"
              onClick={closeMobile}
            >
              Feed
            </Link>
            {currentUser && (
              <Link
                className={`mobile-nav-link ${location.pathname.startsWith("/profile") ? "active" : ""}`}
                to={profileLink}
                onClick={closeMobile}
              >
                Profile (@{username})
              </Link>
            )}
          </div>

          <div className="navbar-mobile-actions">
            {!currentUser ? (
              <>
                <button
                  className="mobile-action-btn mobile-action-outline"
                  onClick={handlelogin}
                >
                  Log In
                </button>
                <button
                  className="mobile-action-btn mobile-action-primary"
                  onClick={handlereg}
                >
                  Register
                </button>
              </>
            ) : (
              <button
                className="mobile-action-btn mobile-action-danger"
                onClick={handlelogout}
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
