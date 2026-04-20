import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogOut, User, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { colors } from "../constants";

export default function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userType, logout, isAuthenticated } = useAuth();
  const ACTIVE_NAV_COLOR = colors.sunglow;
  const ACTIVE_NAV_GLOW = "rgba(252, 202, 65, 0.35)";

  const isActivePath = (path) => location.pathname === path;

  const isRoleEntryActive = (role) => {
    if (location.pathname !== "/login" && location.pathname !== "/signup") {
      return false;
    }
    const preferredRole = location?.state?.preferredRole;
    return preferredRole === role;
  };

  const navLinkStyle = (path, activeOverride) => {
    const isActive =
      typeof activeOverride === "boolean" ? activeOverride : isActivePath(path);
    return {
    color: isActive ? ACTIVE_NAV_COLOR : colors.white,
    textDecoration: "none",
    fontWeight: 600,
    transition: "0.2s",
    cursor: "pointer",
    position: "relative",
    paddingBottom: "0.25rem",
    letterSpacing: "0.5px",
    borderBottom: isActive ? "3px solid " + ACTIVE_NAV_COLOR : "none",
    transform: isActive ? "translateY(-1px) scale(1.03)" : "translateY(0px)",
  };
};

  const accountLinkStyle = (path) => ({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: isActivePath(path) ? ACTIVE_NAV_COLOR : colors.white,
    textDecoration: "none",
    fontWeight: 600,
    letterSpacing: "0.5px",
    padding: "0.5rem 1rem",
    borderRadius: "0.375rem",
    transition: "0.2s",
    cursor: "pointer",
    position: "relative",
    paddingBottom: "0.25rem",
    borderBottom: isActivePath(path) ? "3px solid " + ACTIVE_NAV_COLOR : "none",
    background: isActivePath(path) ? "rgba(255, 255, 255, 0.1)" : "transparent",
    transform: isActivePath(path) ? "translateY(-1px) scale(1.02)" : "translateY(0px)",
    boxShadow: isActivePath(path) ? "0 4px 10px " + ACTIVE_NAV_GLOW : "none",
  });

  const handleLogout = () => {
    if (userType === "customer" || userType === "supplier") {
      localStorage.setItem("lastActiveRole", userType);
    }
    logout();
    navigate("/login", {
      state: {
        preferredRole: userType,
      },
    });
  };

  const getUserFirstName = () => {
    const fullName =
      user?.name ||
      [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      user?.contact_name ||
      user?.company_name ||
      "";

    if (fullName && String(fullName).trim()) {
      return String(fullName).trim().split(/\s+/)[0];
    }

    const email = user?.email;
    if (email && String(email).includes("@")) {
      return String(email).split("@")[0];
    }

    return "User";
  };

  return (
    <nav
      style={{
        backgroundColor: colors.oxfordBlue,
        padding: "1rem 2rem",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
        overflow: "hidden",
      }}
    >
      {/* Subtle Animated Background Elements */}
      <div
        style={{
          position: "absolute",
          top: "-50px",
          right: "20%",
          width: "150px",
          height: "150px",
          background: colors.sunglow,
          borderRadius: "50%",
          filter: "blur(60px)",
          opacity: 0.05,
          animation: "float 8s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-30px",
          left: "30%",
          width: "120px",
          height: "120px",
          background: colors.mintGreen,
          borderRadius: "50%",
          filter: "blur(50px)",
          opacity: 0.04,
          animation: "float 10s ease-in-out infinite",
          animationDelay: "-3s",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link
            to="/"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
            }}
          >
            <img
              src="/hendries-logo.png"
              alt="Hendrie's"
              style={{ height: "40px" }}
            />
          </Link>
          {isAuthenticated && (
            <span
              style={{
                color: colors.white,
                fontSize: "0.95rem",
                fontWeight: 500,
                marginLeft: "0.5rem",
              }}
            >
              Hello, {getUserFirstName()}
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
          {isAuthenticated ? (
            <>
              {userType === "customer" ? (
                <>
                  <Link
                    to="/customers"
                    style={navLinkStyle("/customers")}
                  >
                    Customers
                  </Link>
                  <Link
                    to="/browse"
                    style={navLinkStyle("/browse")}
                  >
                    Browse Storage
                  </Link>
                  <Link
                    to="/reservations"
                    style={navLinkStyle("/reservations")}
                  >
                    Reservations
                  </Link>
                  
                  {/* <Link
                    to="/about"
                    style={navLinkStyle("/about")}
                  >
                    About
                  </Link>
                  
                  <Link
                    to="/contact"
                    style={navLinkStyle("/contact")}
                  >
                    Contact
                  </Link> */}
                  <Link
                    to="/profile"
                    style={accountLinkStyle("/profile")}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.1)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <User size={20} />
                    Account
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/supplier/dashboard"
                    style={navLinkStyle("/supplier/dashboard")}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/supplier/profile"
                    style={navLinkStyle("/supplier/profile")}
                  >
                    Profile
                  </Link>
                   <Link
                    to="/suppliers"
                    style={navLinkStyle("/suppliers")}
                  >
                    Supplier
                  </Link>
                  
                  <Link
                    to="/about"
                    style={navLinkStyle("/about")}
                  >
                    About
                  </Link>
                
                  <Link
                    to="/contact"
                    style={navLinkStyle("/contact")}
                  >
                    Contact
                  </Link>
                  <Link
                    to="/supplier/account"
                    style={accountLinkStyle("/supplier/account")}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.1)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <User size={20} />
                    Account
                  </Link>
                </>
              )}
              <button
                onClick={handleLogout}
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: `1px solid ${
                    userType === "supplier" ? colors.orange : colors.sunglow
                  }`,
                  color:
                    userType === "supplier" ? colors.orange : colors.sunglow,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    userType === "supplier" ? colors.orange : colors.sunglow;
                  e.currentTarget.style.color = colors.oxfordBlue;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.color =
                    userType === "supplier" ? colors.orange : colors.sunglow;
                }}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                state={{ preferredRole: "supplier" }}
                style={navLinkStyle("/login", isRoleEntryActive("supplier"))}
              >
                Supplier
              </Link>
              <Link
                to="/login"
                state={{ preferredRole: "customer" }}
                style={navLinkStyle("/login", isRoleEntryActive("customer"))}
              >
                Customer
              </Link>
               <Link to="/about" style={navLinkStyle("/about")}>About</Link>
              <Link to="/contact" style={navLinkStyle("/contact")}>Contact</Link>
              <Link
                to="/login"
                style={{
                  color: colors.oxfordBlue,
                  background: colors.sunglow,
                  textDecoration: "none",
                  fontWeight: 700,
                  padding: "0.5rem 1.25rem",
                  borderRadius: "0.375rem",
                  transition: "all 0.2s",
                }}
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
