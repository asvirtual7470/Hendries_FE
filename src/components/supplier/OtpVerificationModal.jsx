import React, { useState, useRef, useEffect } from "react";

const TOTAL_COUNTDOWN = 120;

const injectKeyframes = () => {
  if (document.getElementById("otp-modal-styles")) return;
  const style = document.createElement("style");
  style.id = "otp-modal-styles";
  style.textContent = `
    @keyframes otp-pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(17, 71, 134, 0.25); }
      50%       { box-shadow: 0 0 0 10px rgba(17, 71, 134, 0); }
    }
    @keyframes otp-fade-in {
      from { opacity: 0; transform: translateY(18px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes otp-shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-6px); }
      40%, 80% { transform: translateX(6px); }
    }
    .otp-input:focus {
      border-color: #114786 !important;
      background-color: rgba(17,71,134,0.06) !important;
      box-shadow: 0 0 0 3px rgba(17,71,134,0.18) !important;
    }
    .otp-input.filled {
      border-color: #114786;
      background-color: rgba(17,71,134,0.06);
    }
    .otp-verify-btn:not(:disabled):hover {
      filter: brightness(1.07);
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(252,202,65,0.45) !important;
    }
    .otp-verify-btn:not(:disabled):active {
      transform: translateY(0);
    }
    .otp-resend-btn:hover {
      text-decoration: underline;
    }
    .otp-error-row {
      animation: otp-shake 0.4s ease;
    }
  `;
  document.head.appendChild(style);
};

export default function OtpVerificationModal({ email, onVerify, onResend, onBack, isLoading, error, colors }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendCountdown, setResendCountdown] = useState(TOTAL_COUNTDOWN);
  const inputs = useRef([]);

  useEffect(() => { injectKeyframes(); }, []);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const t = setInterval(() => setResendCountdown((p) => p - 1), 1000);
    return () => clearInterval(t);
  }, [resendCountdown]);

  const handleChange = (i, val) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length) {
      const next = ["", "", "", "", "", ""];
      text.split("").forEach((d, i) => { next[i] = d; });
      setOtp(next);
      inputs.current[Math.min(text.length, 5)]?.focus();
    }
    e.preventDefault();
  };

  const handleResend = () => {
    setResendCountdown(TOTAL_COUNTDOWN);
    setOtp(["", "", "", "", "", ""]);
    inputs.current[0]?.focus();
    onResend();
  };

  const otpValue = otp.join("");
  const progress = ((TOTAL_COUNTDOWN - resendCountdown) / TOTAL_COUNTDOWN) * 100;
  const mm = Math.floor(resendCountdown / 60);
  const ss = String(resendCountdown % 60).padStart(2, "0");
  const canVerify = otpValue.length === 6 && !isLoading;

  return (
    <div style={{
      position: "fixed", inset: 0,
      backgroundColor: "rgba(0,10,30,0.62)",
      backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 3000, padding: "20px",
    }}>
      <div style={{
        backgroundColor: "white",
        borderRadius: "24px",
        maxWidth: "460px", width: "100%",
        boxShadow: "0 32px 80px rgba(0,10,40,0.28), 0 0 0 1px rgba(0,0,0,0.04)",
        overflow: "hidden",
        animation: "otp-fade-in 0.35s cubic-bezier(0.22,1,0.36,1)",
      }}>

        {/* ── Gradient header band ── */}
        <div style={{
          background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, #1a6bb5 60%, ${colors.arcticTeal || "#14B8A6"} 100%)`,
          padding: "36px 40px 32px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* decorative blur circles */}
          <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
          <div style={{ position: "absolute", bottom: -20, left: -20, width: 90,  height: 90,  borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />

          {/* Icon */}
          <div style={{
            width: 76, height: 76, borderRadius: "50%",
            background: "rgba(255,255,255,0.18)",
            border: "2px solid rgba(255,255,255,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
            animation: "otp-pulse 2.8s ease-in-out infinite",
            backdropFilter: "blur(4px)",
          }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>

          <h2 style={{ fontSize: "22px", fontWeight: "700", color: "white", margin: "0 0 8px", letterSpacing: "-0.3px" }}>
            Verify your email
          </h2>
          <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,0.8)", margin: 0, lineHeight: 1.55 }}>
            We sent a 6-digit code to<br />
            <strong style={{ color: "white", fontWeight: "600" }}>{email}</strong>
          </p>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: "32px 36px 36px" }}>

          {/* OTP boxes */}
          <div
            style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "24px" }}
            onPaste={handlePaste}
          >
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                autoFocus={i === 0}
                className={`otp-input${digit ? " filled" : ""}`}
                style={{
                  width: "50px", height: "58px",
                  textAlign: "center",
                  fontSize: "22px", fontWeight: "700",
                  border: `2px solid ${digit ? colors.polynesianBlue : colors.gray[300]}`,
                  borderRadius: "12px",
                  outline: "none",
                  color: colors.oxfordBlue,
                  backgroundColor: digit ? `${colors.polynesianBlue}09` : colors.gray[50],
                  transition: "border-color 0.15s, background-color 0.15s, box-shadow 0.15s",
                  cursor: "text",
                  letterSpacing: "0.05em",
                }}
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="otp-error-row" style={{
              fontSize: "13px", color: "#dc2626",
              marginBottom: "16px",
              backgroundColor: "#fef2f2",
              padding: "10px 16px",
              borderRadius: "10px",
              border: "1px solid #fecaca",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Verify button */}
          <button
            className="otp-verify-btn"
            onClick={() => onVerify(otpValue)}
            disabled={!canVerify}
            style={{
              width: "100%",
              padding: "14px",
              background: canVerify
                ? `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.xanthous || "#EBBA47"} 100%)`
                : colors.gray[200],
              color: canVerify ? colors.oxfordBlue : colors.gray[400],
              border: "none",
              borderRadius: "12px",
              fontSize: "15px", fontWeight: "700",
              cursor: canVerify ? "pointer" : "not-allowed",
              marginBottom: "22px",
              transition: "filter 0.2s, transform 0.15s, box-shadow 0.2s",
              boxShadow: canVerify ? "0 4px 14px rgba(252,202,65,0.3)" : "none",
              letterSpacing: "0.01em",
            }}
          >
            {isLoading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: "spin 0.9s linear infinite" }}>
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Verifying…
              </span>
            ) : "Verify & Complete Registration"}
          </button>

          {/* Countdown / Resend */}
          <div style={{ textAlign: "center" }}>
            {resendCountdown > 0 ? (
              <>
                {/* Progress bar */}
                <div style={{ height: "3px", borderRadius: "4px", backgroundColor: colors.gray[200], marginBottom: "10px", overflow: "hidden" }}>
                  <div style={{
                    height: "100%",
                    width: `${progress}%`,
                    background: `linear-gradient(90deg, ${colors.polynesianBlue}, ${colors.arcticTeal || "#14B8A6"})`,
                    borderRadius: "4px",
                    transition: "width 1s linear",
                  }} />
                </div>
                <p style={{ fontSize: "13px", color: colors.gray[500], margin: 0 }}>
                  Didn't receive the code?{" "}
                  <span style={{ color: colors.gray[600], fontWeight: "600" }}>
                    Resend in {mm}:{ss}
                  </span>
                </p>
              </>
            ) : (
              <p style={{ fontSize: "13px", color: colors.gray[500], margin: 0 }}>
                Didn't receive the code?{" "}
                <button
                  className="otp-resend-btn"
                  onClick={handleResend}
                  style={{
                    background: "none", border: "none",
                    color: colors.polynesianBlue,
                    fontWeight: "700", cursor: "pointer",
                    fontSize: "13px", padding: 0,
                  }}
                >
                  Resend OTP
                </button>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
