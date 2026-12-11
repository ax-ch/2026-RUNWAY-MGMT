import React, { useState } from "react";
import { api } from "../api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ onAuthenticated, onShowTeam }) {
  const [crewId, setCrewId] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loginRole, setLoginRole] = useState("Show Director");

  const [fullName, setFullName] = useState("");
  const [crewEmail, setCrewEmail] = useState("");
  const [regRole, setRegRole] = useState("Wardrobe Stylist");
  const [regPasscode, setRegPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!crewId.trim()) {
      setError("Please enter your Crew ID or email.");
      return;
    }
    if (passcode.length < 8) {
      setError("Passcode must be at least 8 characters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const user = await api.login({
        crew_id: crewId,
        passcode,
        role: loginRole,
      });
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!EMAIL_REGEX.test(crewEmail.trim())) {
      setError("Please enter a valid email address containing '@' and a domain.");
      return;
    }
    if (regPasscode.length < 8) {
      setError("Passcode must be at least 8 characters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const user = await api.register({
        full_name: fullName,
        crew_email: crewEmail.trim(),
        role: regRole,
        passcode: regPasscode,
      });
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="vs-stripe-bar" />
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h1 className="brand-serif">Victoria&apos;s Secret Runway Management</h1>
          </div>

          {error && (
            <div
              className="check-item fail"
              style={{ marginBottom: 18, justifyContent: "center" }}
            >
              {error}
            </div>
          )}

          <div className="login-grid">
            {/* Login Column */}
            <form
              noValidate
              onSubmit={handleLogin}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <h2 style={{ fontSize: "1.05rem", textAlign: "center" }}>Login</h2>
              <div className="form-group">
                <label>Crew ID or Email</label>
                <input
                  className="input"
                  placeholder="Enter crew ID or email"
                  value={crewId}
                  onChange={(e) => setCrewId(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Passcode</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Enter passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                />
              </div>
              <div className="role-options">
                <label className="role-radio">
                  <input
                    type="radio"
                    name="loginRole"
                    checked={loginRole === "Show Director"}
                    onChange={() => setLoginRole("Show Director")}
                  />
                  Show Director
                </label>
                <label className="role-radio">
                  <input
                    type="radio"
                    name="loginRole"
                    checked={loginRole === "Wardrobe Stylist"}
                    onChange={() => setLoginRole("Wardrobe Stylist")}
                  />
                  Wardrobe Stylist
                </label>
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                Enter Runway Management
              </button>
            </form>

            <div className="divider-v" />

            {/* Register Column */}
            <form
              noValidate
              onSubmit={handleRegister}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <h2 style={{ fontSize: "1.05rem", textAlign: "center" }}>Register</h2>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  className="input"
                  placeholder="Enter full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Crew Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="Enter crew email"
                  value={crewEmail}
                  onChange={(e) => setCrewEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Assigned Role</label>
                <select
                  className="select"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <option value="Wardrobe Stylist">Wardrobe Stylist</option>
                  <option value="Show Director">Show Director</option>
                </select>
              </div>
              <div className="form-group">
                <label>Passcode</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Create passcode (min 8 characters)"
                  value={regPasscode}
                  onChange={(e) => setRegPasscode(e.target.value)}
                />
              </div>
              <button className="btn btn-secondary" type="submit" disabled={loading}>
                Create Crew Profile
              </button>
            </form>
          </div>

          {onShowTeam && (
            <div className="login-team-link">
              <button type="button" className="btn btn-secondary btn-sm" onClick={onShowTeam}>
                Meet the team
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
