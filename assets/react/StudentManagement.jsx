import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";

/* ---------------------------------------------------------
   Design tokens
--------------------------------------------------------- */
const COLORS = {
  bg: "#F7F8FA",
  surface: "#FFFFFF",
  surfaceAlt: "#FBFBFC",
  text: "#14141A",
  textSoft: "#6B7280",
  textFaint: "#9CA3AF",
  border: "#E5E7EB",
  borderSoft: "#EEF0F2",
  indigo: "#4338CA",
  purple: "#7E22CE",
  indigoSoft: "#EEF0FF",
  success: "#16A34A",
  successSoft: "#EAFBF0",
  danger: "#DC2626",
  dangerSoft: "#FDEEEE",
};

const GRADIENT = `linear-gradient(135deg, ${COLORS.indigo} 0%, ${COLORS.purple} 100%)`;

const FONT = `'Inter', ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
const MONO = `ui-monospace, "SF Mono", "Roboto Mono", monospace`;

/* ---------------------------------------------------------
   Small helpers
--------------------------------------------------------- */
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const AVATAR_PAIRS = [
  ["#4338CA", "#7E22CE"],
  ["#0891B2", "#4338CA"],
  ["#7E22CE", "#DB2777"],
  ["#0F766E", "#0891B2"],
  ["#B45309", "#DC2626"],
  ["#4F46E5", "#0EA5E9"],
  ["#65A30D", "#0891B2"],
  ["#9333EA", "#4338CA"],
];

function avatarGradient(seed) {
  const [a, b] = AVATAR_PAIRS[hashString(seed) % AVATAR_PAIRS.length];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

function initials(first, last) {
  return `${(first || "").charAt(0)}${(last || "").charAt(0)}`.toUpperCase() || "?";
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

/* ---------------------------------------------------------
   Seed data
--------------------------------------------------------- */
const SEED_STUDENTS = [
  { id: "s1", firstName: "Amara", lastName: "Ndiaye", email: "amara.ndiaye@campus.edu", birthdate: "2003-04-12", program: "Computer Science" },
  { id: "s2", firstName: "Liam", lastName: "O'Connor", email: "liam.oconnor@campus.edu", birthdate: "2002-11-02", program: "Mechanical Eng." },
  { id: "s3", firstName: "Yuki", lastName: "Tanaka", email: "yuki.tanaka@campus.edu", birthdate: "2004-01-27", program: "Design" },
  { id: "s4", firstName: "Sofia", lastName: "Rakoto", email: "sofia.rakoto@campus.edu", birthdate: "2003-08-19", program: "Economics" },
  { id: "s5", firstName: "Noah", lastName: "Berg", email: "noah.berg@campus.edu", birthdate: "2002-06-05", program: "Physics" },
  { id: "s6", firstName: "Priya", lastName: "Sharma", email: "priya.sharma@campus.edu", birthdate: "2004-03-30", program: "Computer Science" },
  { id: "s7", firstName: "Diego", lastName: "Fernandez", email: "diego.fernandez@campus.edu", birthdate: "2003-12-14", program: "Law" },
  { id: "s8", firstName: "Chloe", lastName: "Martin", email: "chloe.martin@campus.edu", birthdate: "2002-09-08", program: "Biology" },
];

const ADMIN = { email: "admin@campus.edu", password: "admin123", name: "Admin User" };

/* ---------------------------------------------------------
   Toast system
--------------------------------------------------------- */
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return { toasts, push };
}

function ToastStack({ toasts }) {
  return (
    <div
      style={{ position: "fixed", top: 20, right: 20, zIndex: 200, display: "flex", flexDirection: "column", gap: 10 }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: "12px 16px",
            minWidth: 260,
            boxShadow: "0 10px 30px -8px rgba(20,20,26,0.18), 0 2px 6px rgba(20,20,26,0.06)",
            animation: "toastIn 220ms ease-out",
          }}
        >
          <span
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: t.type === "danger" ? COLORS.dangerSoft : COLORS.successSoft,
              color: t.type === "danger" ? COLORS.danger : COLORS.success,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {t.type === "danger" ? "!" : "✓"}
          </span>
          <span style={{ fontSize: 13.5, color: COLORS.text, fontWeight: 500 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------
   Reusable UI atoms
--------------------------------------------------------- */
function Button({ children, variant = "primary", size = "md", icon, style, ...props }) {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontFamily: FONT,
    fontWeight: 600,
    borderRadius: 10,
    border: "1px solid transparent",
    cursor: props.disabled ? "not-allowed" : "pointer",
    opacity: props.disabled ? 0.55 : 1,
    transition: "all 150ms ease",
    fontSize: size === "sm" ? 13 : 14,
    padding: size === "sm" ? "7px 12px" : "10px 18px",
    outline: "none",
  };
  const variants = {
    primary: { background: GRADIENT, color: "#fff", boxShadow: "0 4px 14px -4px rgba(67,56,202,0.45)" },
    secondary: { background: COLORS.surface, color: COLORS.text, border: `1px solid ${COLORS.border}` },
    ghost: { background: "transparent", color: COLORS.textSoft },
    danger: { background: COLORS.danger, color: "#fff", boxShadow: "0 4px 14px -4px rgba(220,38,38,0.4)" },
    dangerGhost: { background: COLORS.dangerSoft, color: COLORS.danger },
  };
  return (
    <button
      {...props}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={(e) => {
        if (props.disabled) return;
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.filter = "brightness(1.04)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.filter = "none";
      }}
      onFocus={(e) => {
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(67,56,202,0.25)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.boxShadow = variants[variant].boxShadow || "none";
      }}
    >
      {icon}
      {children}
    </button>
  );
}

function Field({ label, error, children, required }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontFamily: FONT }}>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.textSoft, letterSpacing: 0.2 }}>
        {label} {required && <span style={{ color: COLORS.danger }}>*</span>}
      </span>
      {children}
      {error && <span style={{ fontSize: 12, color: COLORS.danger, fontWeight: 500 }}>{error}</span>}
    </label>
  );
}

const inputStyle = (hasError) => ({
  fontFamily: FONT,
  fontSize: 14,
  padding: "10px 12px",
  borderRadius: 9,
  border: `1px solid ${hasError ? COLORS.danger : COLORS.border}`,
  background: COLORS.surfaceAlt,
  color: COLORS.text,
  outline: "none",
  transition: "border-color 150ms ease, box-shadow 150ms ease",
});

const TextInput = React.forwardRef(function TextInput({ error, ...props }, ref) {
  return (
    <input
      {...props}
      ref={ref}
      style={inputStyle(!!error)}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = COLORS.indigo;
        e.currentTarget.style.boxShadow = "0 0 0 3px rgba(67,56,202,0.12)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = error ? COLORS.danger : COLORS.border;
        e.currentTarget.style.boxShadow = "none";
        props.onBlur?.(e);
      }}
    />
  );
});

/* ---------------------------------------------------------
   Login page
--------------------------------------------------------- */
function LoginPage({ onLogin, accounts, onGoRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  function submit() {
    const errs = {};
    if (!email) errs.email = "Email is required";
    else if (!validEmail(email)) errs.email = "Enter a valid email address";
    if (!password) errs.password = "Password is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setTimeout(() => {
      const account = accounts.find(
        (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password
      );
      if (account) {
        onLogin({ name: account.name, email: account.email });
      } else {
        setErrors({ form: "Incorrect email or password." });
        setShake(true);
        setTimeout(() => setShake(false), 420);
      }
      setLoading(false);
    }, 550);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        background: COLORS.bg,
        position: "relative",
        overflow: "hidden",
        padding: 20,
      }}
    >
      {/* ambient glow */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(67,56,202,0.14) 0%, rgba(126,34,206,0.06) 45%, transparent 70%)",
          filter: "blur(10px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(20,20,26,0.035) 1px, transparent 0)",
          backgroundSize: "26px 26px",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 400,
          background: "rgba(255,255,255,0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: `1px solid ${COLORS.border}`,
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 20px 60px -12px rgba(20,20,26,0.15)",
          animation: shake ? "shake 420ms ease" : "none",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              background: GRADIENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 20px -6px rgba(67,56,202,0.5)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3L2 8l10 5 10-5-10-5z"
                stroke="#fff"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, margin: 0, letterSpacing: -0.3, color: COLORS.text }}>
              Cohort
            </h1>
            <p style={{ fontSize: 13, color: COLORS.textSoft, margin: "3px 0 0" }}>Administrator sign in</p>
          </div>
        </div>

        {errors.form && (
          <div
            style={{
              background: COLORS.dangerSoft,
              color: COLORS.danger,
              fontSize: 13,
              fontWeight: 500,
              borderRadius: 9,
              padding: "9px 12px",
              marginBottom: 16,
            }}
          >
            {errors.form}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Email" error={errors.email} required>
            <TextInput
              type="email"
              placeholder="admin@campus.edu"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              autoComplete="username"
            />
          </Field>
          <Field label="Password" error={errors.password} required>
            <TextInput
              type="password"
              placeholder="••••••••"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              autoComplete="current-password"
            />
          </Field>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: -6 }}>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              style={{ fontSize: 12.5, color: COLORS.indigo, textDecoration: "none", fontWeight: 500 }}
            >
              Forgot password?
            </a>
          </div>

          <Button type="button" onClick={submit} disabled={loading} style={{ width: "100%", padding: "11px 18px", marginTop: 4 }}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </div>

        <p style={{ textAlign: "center", fontSize: 11.5, color: COLORS.textFaint, marginTop: 22, marginBottom: 0 }}>
          Demo credentials — admin@campus.edu / admin123
        </p>
        <p style={{ textAlign: "center", fontSize: 13, color: COLORS.textSoft, marginTop: 14, marginBottom: 0 }}>
          Pas encore de compte ?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onGoRegister();
            }}
            style={{ color: COLORS.indigo, fontWeight: 600, textDecoration: "none" }}
          >
            Créer un compte
          </a>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Register page (email + password only)
--------------------------------------------------------- */
function RegisterPage({ onRegister, onGoLogin, accounts }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function submit() {
    const errs = {};
    if (!email) errs.email = "Email is required";
    else if (!validEmail(email)) errs.email = "Enter a valid email address";
    else if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase()))
      errs.email = "An account with this email already exists";
    if (!password) errs.password = "Password is required";
    else if (password.length < 6) errs.password = "Password must be at least 6 characters";
    if (confirm !== password) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setTimeout(() => {
      onRegister({ email, password, name: email.split("@")[0] });
      setLoading(false);
    }, 550);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        background: COLORS.bg,
        position: "relative",
        overflow: "hidden",
        padding: 20,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(67,56,202,0.14) 0%, rgba(126,34,206,0.06) 45%, transparent 70%)",
          filter: "blur(10px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(20,20,26,0.035) 1px, transparent 0)",
          backgroundSize: "26px 26px",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 400,
          background: "rgba(255,255,255,0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: `1px solid ${COLORS.border}`,
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 20px 60px -12px rgba(20,20,26,0.15)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 13,
              background: GRADIENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 20px -6px rgba(67,56,202,0.5)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 3L2 8l10 5 10-5-10-5z" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, margin: 0, letterSpacing: -0.3, color: COLORS.text }}>
              Cohort
            </h1>
            <p style={{ fontSize: 13, color: COLORS.textSoft, margin: "3px 0 0" }}>Créer un compte</p>
          </div>
        </div>

        {errors.form && (
          <div
            style={{
              background: COLORS.dangerSoft,
              color: COLORS.danger,
              fontSize: 13,
              fontWeight: 500,
              borderRadius: 9,
              padding: "9px 12px",
              marginBottom: 16,
            }}
          >
            {errors.form}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Email" error={errors.email} required>
            <TextInput
              type="email"
              placeholder="vous@exemple.com"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              autoComplete="username"
            />
          </Field>
          <Field label="Mot de passe" error={errors.password} required>
            <TextInput
              type="password"
              placeholder="6 caractères minimum"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Confirmer le mot de passe" error={errors.confirm} required>
            <TextInput
              type="password"
              placeholder="••••••••"
              value={confirm}
              error={errors.confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              autoComplete="new-password"
            />
          </Field>

          <Button type="button" onClick={submit} disabled={loading} style={{ width: "100%", padding: "11px 18px", marginTop: 4 }}>
            {loading ? "Création…" : "Créer mon compte"}
          </Button>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: COLORS.textSoft, marginTop: 22, marginBottom: 0 }}>
          Déjà inscrit ?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onGoLogin();
            }}
            style={{ color: COLORS.indigo, fontWeight: 600, textDecoration: "none" }}
          >
            Se connecter
          </a>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Sidebar
--------------------------------------------------------- */
function Sidebar({ current, admin, onLogout, onNavigate, mobileOpen, setMobileOpen }) {
  const items = [
    { key: "dashboard", label: "Dashboard", icon: "grid" },
    { key: "students", label: "Students", icon: "users" },
    { key: "settings", label: "Settings", icon: "gear" },
  ];

  const icons = {
    grid: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    ),
    users: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.7" />
        <path d="M3.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="17" cy="9" r="2.6" stroke="currentColor" strokeWidth="1.7" />
        <path d="M15.5 14.2c2.5.3 4.5 2.6 4.5 5.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
    gear: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 00-2-1.2L14.2 3H9.8l-.4 2.6a7 7 0 00-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 005 12a7 7 0 00.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 002 1.2l.4 2.6h4.4l.4-2.6a7 7 0 002-1.2l2.3.9 2-3.4-2-1.5c.07-.4.1-.8.1-1.2z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(20,20,26,0.35)", zIndex: 40 }}
          className="sidebar-overlay"
        />
      )}
      <aside
        style={{
          width: 244,
          flexShrink: 0,
          background: COLORS.surface,
          borderRight: `1px solid ${COLORS.border}`,
          display: "flex",
          flexDirection: "column",
          padding: "22px 16px",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: mobileOpen ? 0 : undefined,
          zIndex: 45,
          transition: "left 220ms ease",
        }}
        className={`app-sidebar ${mobileOpen ? "open" : ""}`}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 26px" }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: GRADIENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 3L2 8l10 5 10-5-10-5z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15.5, letterSpacing: -0.3, color: COLORS.text }}>
            Cohort
          </span>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {items.map((it) => {
            const active = current === it.key;
            return (
              <button
                key={it.key}
                onClick={() => {
                  onNavigate(it.key);
                  setMobileOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  padding: "9px 12px",
                  borderRadius: 9,
                  border: "none",
                  background: active ? COLORS.indigoSoft : "transparent",
                  color: active ? COLORS.indigo : COLORS.textSoft,
                  fontFamily: FONT,
                  fontSize: 13.8,
                  fontWeight: active ? 600 : 500,
                  cursor: "pointer",
                  textAlign: "left",
                  width: "100%",
                }}
              >
                {icons[it.icon]}
                {it.label}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 10px",
              borderRadius: 11,
              background: COLORS.surfaceAlt,
              border: `1px solid ${COLORS.borderSoft}`,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: avatarGradient(admin.email),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials(admin.name.split(" ")[0], admin.name.split(" ")[1] || "")}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.8, fontWeight: 600, color: COLORS.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {admin.name}
              </div>
              <div style={{ fontSize: 11, color: COLORS.textFaint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {admin.email}
              </div>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onLogout} style={{ justifyContent: "center" }}>
            Log out
          </Button>
        </div>
      </aside>
    </>
  );
}

/* ---------------------------------------------------------
   Settings page
--------------------------------------------------------- */
function SettingsPage({ admin, onUpdateAdmin, push }) {
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function submit() {
    const errs = {};
    if (!name.trim()) errs.name = "Name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!validEmail(email)) errs.email = "Enter a valid email address";
    if (password && password.length < 6) errs.password = "Password must be at least 6 characters";
    if (password && confirm !== password) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setTimeout(() => {
      onUpdateAdmin({ name: name.trim(), email: email.trim(), password: password || undefined });
      setPassword("");
      setConfirm("");
      setSaving(false);
      push("Profile updated.");
    }, 400);
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <div
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 16,
          padding: 26,
          boxShadow: "0 1px 2px rgba(20,20,26,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: avatarGradient(admin.email),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 17,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initials(admin.name.split(" ")[0], admin.name.split(" ")[1] || "")}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>{admin.name}</div>
            <div style={{ fontSize: 12.5, color: COLORS.textFaint }}>{admin.email}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Full name" error={errors.name} required>
            <TextInput value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email" error={errors.email} required>
            <TextInput type="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="New password" error={errors.password}>
            <TextInput
              type="password"
              placeholder="Leave blank to keep current password"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Confirm new password" error={errors.confirm}>
            <TextInput
              type="password"
              placeholder="••••••••"
              value={confirm}
              error={errors.confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </Field>

          <Button type="button" onClick={submit} disabled={saving} style={{ alignSelf: "flex-start", marginTop: 4 }}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Delete confirmation modal
--------------------------------------------------------- */
function ConfirmDeleteModal({ student, onCancel, onConfirm }) {
  if (!student) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20,20,26,0.42)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 20,
        animation: "fadeIn 160ms ease",
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: COLORS.surface,
          borderRadius: 18,
          padding: 28,
          width: "100%",
          maxWidth: 380,
          boxShadow: "0 30px 70px -15px rgba(20,20,26,0.3)",
          fontFamily: FONT,
          animation: "modalIn 200ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: COLORS.dangerSoft,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 9v4M12 17h.01" stroke={COLORS.danger} strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="9" stroke={COLORS.danger} strokeWidth="1.8" />
          </svg>
        </div>
        <h3 style={{ fontSize: 16.5, fontWeight: 700, margin: "0 0 6px", color: COLORS.text }}>Delete student</h3>
        <p style={{ fontSize: 13.8, color: COLORS.textSoft, margin: "0 0 22px", lineHeight: 1.5 }}>
          Are you sure you want to delete{" "}
          <strong style={{ color: COLORS.text }}>
            {student.firstName} {student.lastName}
          </strong>
          ? This record will be permanently removed.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => onConfirm(student)}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Add / Edit student modal
--------------------------------------------------------- */
const PROGRAMS = ["Computer Science", "Mechanical Eng.", "Design", "Economics", "Physics", "Law", "Biology", "Literature"];

function StudentFormModal({ student, onCancel, onSave }) {
  const isEdit = !!student;
  const [form, setForm] = useState(
    student || { firstName: "", lastName: "", email: "", birthdate: "", program: PROGRAMS[0] }
  );
  const [errors, setErrors] = useState({});
  const firstFieldRef = useRef(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = "First name is required";
    if (!form.lastName.trim()) errs.lastName = "Last name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!validEmail(form.email)) errs.email = "Enter a valid email address";
    if (!form.birthdate) errs.birthdate = "Birthdate is required";
    else if (new Date(form.birthdate) > new Date()) errs.birthdate = "Birthdate can't be in the future";
    return errs;
  }

  function submit() {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...form, id: student?.id || `s${Date.now()}` });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && e.target.tagName !== "SELECT") {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20,20,26,0.42)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: 20,
        animation: "fadeIn 160ms ease",
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        style={{
          background: COLORS.surface,
          borderRadius: 20,
          padding: 30,
          width: "100%",
          maxWidth: 460,
          boxShadow: "0 30px 70px -15px rgba(20,20,26,0.3)",
          fontFamily: FONT,
          animation: "modalIn 200ms cubic-bezier(0.16,1,0.3,1)",
          maxHeight: "88vh",
          overflowY: "auto",
        }}
      >
        <h3 style={{ fontSize: 17.5, fontWeight: 700, margin: "0 0 4px", color: COLORS.text, letterSpacing: -0.2 }}>
          {isEdit ? "Edit student" : "Add new student"}
        </h3>
        <p style={{ fontSize: 13, color: COLORS.textSoft, margin: "0 0 22px" }}>
          {isEdit ? "Update this student's record." : "Fill in the details to create a new record."}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <Field label="First name" error={errors.firstName} required>
            <TextInput
              ref={firstFieldRef}
              value={form.firstName}
              error={errors.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              placeholder="Amara"
            />
          </Field>
          <Field label="Last name" error={errors.lastName} required>
            <TextInput
              value={form.lastName}
              error={errors.lastName}
              onChange={(e) => update("lastName", e.target.value)}
              placeholder="Ndiaye"
            />
          </Field>
        </div>

        <div style={{ marginBottom: 14 }}>
          <Field label="Email" error={errors.email} required>
            <TextInput
              type="email"
              value={form.email}
              error={errors.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="amara.ndiaye@campus.edu"
            />
          </Field>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 22 }}>
          <Field label="Birthdate" error={errors.birthdate} required>
            <TextInput
              type="date"
              value={form.birthdate}
              error={errors.birthdate}
              onChange={(e) => update("birthdate", e.target.value)}
            />
          </Field>
          <Field label="Program">
            <select
              value={form.program}
              onChange={(e) => update("program", e.target.value)}
              style={{ ...inputStyle(false), cursor: "pointer" }}
            >
              {PROGRAMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={submit}>{isEdit ? "Save changes" : "Save student"}</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Empty state
--------------------------------------------------------- */
function EmptyState({ searching, onAdd }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "64px 20px", textAlign: "center" }}>
      <svg width="88" height="88" viewBox="0 0 120 120" fill="none" style={{ marginBottom: 18 }}>
        <circle cx="60" cy="60" r="58" fill={COLORS.indigoSoft} />
        <rect x="34" y="42" width="52" height="38" rx="6" fill="#fff" stroke={COLORS.border} strokeWidth="1.5" />
        <path d="M34 52h52" stroke={COLORS.border} strokeWidth="1.5" />
        <circle cx="60" cy="66" r="8" stroke={COLORS.indigo} strokeWidth="2" fill="none" />
        <path d="M56 66l3 3 6-6" stroke={COLORS.indigo} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 style={{ fontFamily: FONT, fontSize: 16, fontWeight: 700, color: COLORS.text, margin: "0 0 6px" }}>
        {searching ? "No matching students" : "No students yet"}
      </h3>
      <p style={{ fontFamily: FONT, fontSize: 13.5, color: COLORS.textSoft, margin: "0 0 20px", maxWidth: 280 }}>
        {searching
          ? "Try a different name, email, or program."
          : "Add your first student record to get started."}
      </p>
      {!searching && <Button onClick={onAdd}>Add new student</Button>}
    </div>
  );
}

/* ---------------------------------------------------------
   Dashboard
--------------------------------------------------------- */
const PAGE_SIZE = 6;

function Dashboard({ admin, onLogout, onUpdateAdmin }) {
  const [navPage, setNavPage] = useState("dashboard"); // 'dashboard' | 'students' | 'settings'
  const [students, setStudents] = useState(SEED_STUDENTS);
  const [query, setQuery] = useState("");
  const [tablePage, setTablePage] = useState(1);
  const [modal, setModal] = useState(null); // {type: 'add'|'edit', student?}
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toasts, push } = useToasts();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.firstName, s.lastName, s.email, s.program].join(" ").toLowerCase().includes(q)
    );
  }, [students, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(tablePage, totalPages);
  const pageItems = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  function handleSave(student) {
    const isEdit = students.some((s) => s.id === student.id);
    setStudents((list) => (isEdit ? list.map((s) => (s.id === student.id ? student : s)) : [student, ...list]));
    setModal(null);
    push(isEdit ? `${student.firstName} ${student.lastName} updated.` : `${student.firstName} ${student.lastName} added.`);
    if (!isEdit) setTablePage(1);
  }

  function handleDelete(student) {
    setStudents((list) => list.filter((s) => s.id !== student.id));
    setDeleteTarget(null);
    push(`${student.firstName} ${student.lastName} deleted.`, "danger");
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, fontFamily: FONT }}>
      <style>{`
        @media (max-width: 880px) {
          .app-sidebar { left: -260px !important; box-shadow: 0 0 40px rgba(0,0,0,0.15); }
          .app-sidebar.open { left: 0 !important; }
          .app-main { margin-left: 0 !important; }
          .sidebar-overlay { display: block; }
        }
        @media (min-width: 881px) {
          .sidebar-overlay { display: none; }
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes toastIn { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes shake { 10%,90% { transform: translateX(-1px); } 20%,80% { transform: translateX(2px); } 30%,50%,70% { transform: translateX(-4px); } 40%,60% { transform: translateX(4px); } }
        table.students-table tbody tr:hover { background: ${COLORS.surfaceAlt}; }
        input[type="date"]::-webkit-calendar-picker-indicator { cursor: pointer; opacity: 0.6; }
        ::selection { background: rgba(67,56,202,0.18); }
      `}</style>

      <ToastStack toasts={toasts} />

      <Sidebar current={navPage} admin={admin} onLogout={onLogout} onNavigate={setNavPage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="app-main" style={{ marginLeft: 244, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 28px",
            borderBottom: `1px solid ${COLORS.border}`,
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(10px)",
            position: "sticky",
            top: 0,
            zIndex: 30,
          }}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="mobile-menu-btn"
            style={{
              display: "none",
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
              borderRadius: 8,
              width: 34,
              height: 34,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4 6h16M4 12h16M4 18h16" stroke={COLORS.text} strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <style>{`@media (max-width: 880px) { .mobile-menu-btn { display: flex !important; } }`}</style>
          <div>
            <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: 0, color: COLORS.text, letterSpacing: -0.2 }}>
              {navPage === "settings" ? "Settings" : "Student Management"}
            </h2>
            <p style={{ fontSize: 12, color: COLORS.textFaint, margin: "1px 0 0" }}>
              {navPage === "settings"
                ? "Manage your administrator profile"
                : `${students.length} student${students.length !== 1 ? "s" : ""} total`}
            </p>
          </div>
        </header>

        <main style={{ flex: 1, padding: "24px 28px 40px", maxWidth: 1180, width: "100%", margin: "0 auto" }}>
          {navPage === "settings" ? (
            <SettingsPage admin={admin} onUpdateAdmin={onUpdateAdmin} push={push} />
          ) : (
          <>
          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
            <StatCard label="Total students" value={students.length} accent />
            <StatCard label="Programs" value={new Set(students.map((s) => s.program)).size} />
            <StatCard label="Showing" value={`${filtered.length} of ${students.length}`} />
          </div>

          {/* Action bar */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 360 }}>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
              >
                <circle cx="11" cy="11" r="7" stroke={COLORS.textFaint} strokeWidth="1.8" />
                <path d="M21 21l-3.8-3.8" stroke={COLORS.textFaint} strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setTablePage(1);
                }}
                placeholder="Search by name, email, or program…"
                style={{ ...inputStyle(false), width: "100%", paddingLeft: 34, boxSizing: "border-box" }}
              />
            </div>
            <Button onClick={() => setModal({ type: "add" })} icon={<PlusIcon />}>
              Add new student
            </Button>
          </div>

          {/* Table */}
          <div
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 1px 2px rgba(20,20,26,0.04)",
            }}
          >
            {pageItems.length === 0 ? (
              <EmptyState searching={!!query} onAdd={() => setModal({ type: "add" })} />
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="students-table" style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
                  <thead>
                    <tr style={{ background: COLORS.surfaceAlt }}>
                      {["Student", "Email", "Birthdate", "Program", ""].map((h, i) => (
                        <th
                          key={i}
                          style={{
                            textAlign: "left",
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: COLORS.textFaint,
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                            padding: "12px 20px",
                            borderBottom: `1px solid ${COLORS.border}`,
                            position: "sticky",
                            top: 0,
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((s, idx) => (
                      <tr
                        key={s.id}
                        style={{
                          borderBottom: idx === pageItems.length - 1 ? "none" : `1px solid ${COLORS.borderSoft}`,
                          transition: "background 120ms ease",
                        }}
                      >
                        <td style={{ padding: "12px 20px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                            <div
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: "50%",
                                background: avatarGradient(s.email),
                                color: "#fff",
                                fontSize: 12.5,
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                              }}
                            >
                              {initials(s.firstName, s.lastName)}
                            </div>
                            <span style={{ fontSize: 13.8, fontWeight: 600, color: COLORS.text }}>
                              {s.firstName} {s.lastName}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 20px", fontSize: 13.2, color: COLORS.textSoft, fontFamily: MONO }}>
                          {s.email}
                        </td>
                        <td style={{ padding: "12px 20px", fontSize: 13.2, color: COLORS.textSoft, fontFamily: MONO }}>
                          {formatDate(s.birthdate)}
                        </td>
                        <td style={{ padding: "12px 20px" }}>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: COLORS.indigo,
                              background: COLORS.indigoSoft,
                              borderRadius: 999,
                              padding: "4px 10px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {s.program}
                          </span>
                        </td>
                        <td style={{ padding: "12px 20px", textAlign: "right" }}>
                          <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                            <IconButton title="Edit" onClick={() => setModal({ type: "edit", student: s })}>
                              <EditIcon />
                            </IconButton>
                            <IconButton title="Delete" danger onClick={() => setDeleteTarget(s)}>
                              <TrashIcon />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pageItems.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 20px",
                  borderTop: `1px solid ${COLORS.border}`,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 12.5, color: COLORS.textFaint }}>
                  Page {pageSafe} of {totalPages}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <Button variant="secondary" size="sm" disabled={pageSafe <= 1} onClick={() => setTablePage((p) => p - 1)}>
                    Previous
                  </Button>
                  <Button variant="secondary" size="sm" disabled={pageSafe >= totalPages} onClick={() => setTablePage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
          </>
          )}
        </main>
      </div>

      {modal && (
        <StudentFormModal
          student={modal.type === "edit" ? modal.student : null}
          onCancel={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      <ConfirmDeleteModal student={deleteTarget} onCancel={() => setDeleteTarget(null)} onConfirm={handleDelete} />
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div
      style={{
        background: accent ? GRADIENT : COLORS.surface,
        border: accent ? "none" : `1px solid ${COLORS.border}`,
        borderRadius: 14,
        padding: "16px 18px",
        boxShadow: accent ? "0 10px 26px -10px rgba(67,56,202,0.5)" : "0 1px 2px rgba(20,20,26,0.04)",
      }}
    >
      <div style={{ fontSize: 11.5, fontWeight: 600, color: accent ? "rgba(255,255,255,0.85)" : COLORS.textFaint, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 23, fontWeight: 700, color: accent ? "#fff" : COLORS.text, letterSpacing: -0.4 }}>{value}</div>
    </div>
  );
}

function IconButton({ children, danger, title, ...props }) {
  return (
    <button
      {...props}
      title={title}
      style={{
        width: 30,
        height: 30,
        borderRadius: 8,
        border: `1px solid ${COLORS.border}`,
        background: COLORS.surface,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: danger ? COLORS.danger : COLORS.textSoft,
        transition: "all 130ms ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger ? COLORS.dangerSoft : COLORS.indigoSoft;
        e.currentTarget.style.borderColor = danger ? COLORS.danger : COLORS.indigo;
        e.currentTarget.style.color = danger ? COLORS.danger : COLORS.indigo;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = COLORS.surface;
        e.currentTarget.style.borderColor = COLORS.border;
        e.currentTarget.style.color = danger ? COLORS.danger : COLORS.textSoft;
      }}
    >
      {children}
    </button>
  );
}

function PlusIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7h16M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m2 0v13a2 2 0 01-2 2H9a2 2 0 01-2-2V7h10z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------------------------------------------------
   App root
--------------------------------------------------------- */
export default function App() {
  const [accounts, setAccounts] = useState([
    { email: ADMIN.email, password: ADMIN.password, name: ADMIN.name },
  ]);
  const [admin, setAdmin] = useState(null);
  const [authView, setAuthView] = useState("login"); // "login" | "register"

  function handleRegister({ email, password, name }) {
    setAccounts((list) => [...list, { email, password, name }]);
    setAdmin({ name, email }); // auto-login after registration
  }

  function handleUpdateAdmin(updated) {
    setAccounts((list) =>
      list.map((a) =>
        a.email.toLowerCase() === admin.email.toLowerCase()
          ? { ...a, name: updated.name, email: updated.email, password: updated.password || a.password }
          : a
      )
    );
    setAdmin({ name: updated.name, email: updated.email });
  }

  if (admin) {
    return <Dashboard admin={admin} onLogout={() => setAdmin(null)} onUpdateAdmin={handleUpdateAdmin} />;
  }

  return authView === "register" ? (
    <RegisterPage accounts={accounts} onRegister={handleRegister} onGoLogin={() => setAuthView("login")} />
  ) : (
    <LoginPage accounts={accounts} onLogin={setAdmin} onGoRegister={() => setAuthView("register")} />
  );
}
