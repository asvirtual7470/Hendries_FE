import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Warehouse,
  TrendingUp,
  Users,
  DollarSign,
  Package,
  Thermometer,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
  Settings,
  XCircle,
  Activity,
  Target,
  Zap,
  TrendingDown,
  Edit2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants";
import ProductsTab from "../../components/ProductsTab";

// Sample data for MVP demo
const SAMPLE_DATA = {
  facilities: [
    {
      id: 1,
      name: "Oakland Cold Storage Facility",
      city: "Oakland",
      state: "CA",
      capacity: 5000,
      occupied: 3750,
      temperatureZones: ["Freezer", "Cooler", "Ambient"],
      baseRate: 32,
      rateUnit: "pallet/month",
    },
    {
      id: 2,
      name: "Phoenix Distribution Center",
      city: "Phoenix",
      state: "AZ",
      capacity: 3200,
      occupied: 2240,
      temperatureZones: ["Freezer", "Cooler"],
      baseRate: 28,
      rateUnit: "pallet/month",
    },
  ],
  bookings: {
    active: [
      {
        id: "BK-2847",
        customer: "Fresh Harvest Foods",
        facility: "Oakland Cold Storage Facility",
        capacity: "850 pallets",
        startDate: "2025-12-01",
        revenue: 27200,
        temperature: "Freezer (-10°F)",
        productType: "Frozen Vegetables",
      },
      {
        id: "BK-2891",
        customer: "Pacific Seafood Co.",
        facility: "Oakland Cold Storage Facility",
        capacity: "420 pallets",
        startDate: "2025-12-15",
        revenue: 13440,
        temperature: "Blast Freezer (-20°F)",
        productType: "Frozen Seafood",
      },
      {
        id: "BK-2903",
        customer: "Desert Valley Meats",
        facility: "Phoenix Distribution Center",
        capacity: "680 pallets",
        startDate: "2026-01-05",
        revenue: 19040,
        temperature: "Freezer (-10°F)",
        productType: "Frozen Meat Products",
      },
    ],
    pending: [
      {
        id: "RQ-3421",
        customer: "Mountain View Dairy",
        requestedCapacity: "320 pallets",
        temperature: "Cooler (35°F)",
        duration: "6 months",
        requestDate: "2026-01-20",
        productType: "Dairy Products",
        estimatedRevenue: 9600,
      },
      {
        id: "RQ-3445",
        customer: "Southwest Produce",
        requestedCapacity: "540 pallets",
        temperature: "Cooler (40°F)",
        duration: "3 months",
        requestDate: "2026-01-22",
        productType: "Fresh Produce",
        estimatedRevenue: 14580,
      },
    ],
    closed: [
      {
        id: "BK-2756",
        customer: "California Organics",
        facility: "Oakland Cold Storage Facility",
        capacity: "280 pallets",
        completedDate: "2026-01-15",
        totalRevenue: 8960,
        duration: "4 months",
      },
      {
        id: "BK-2812",
        customer: "Arizona Food Distributors",
        facility: "Phoenix Distribution Center",
        capacity: "190 pallets",
        completedDate: "2026-01-10",
        totalRevenue: 5320,
        duration: "3 months",
      },
    ],
  },
};

export default function SupplierDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("pending");
  const [supplierProfile, setSupplierProfile] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [quotes, setQuotes] = useState([]);

  // State for managing bookings
  const [activeBookings, setActiveBookings] = useState(
    SAMPLE_DATA.bookings.active,
  );
  const [pendingRequests, setPendingRequests] = useState(
    SAMPLE_DATA.bookings.pending,
  );
  const [closedBookings, setClosedBookings] = useState(
    SAMPLE_DATA.bookings.closed,
  );
  const [bookingSubTab, setBookingSubTab] = useState("active");

  // Check for saved tab preference on mount
  useEffect(() => {
    const savedTab = localStorage.getItem("supplierDashboardActiveTab");
    if (savedTab) {
      setActiveTab(savedTab);
      localStorage.removeItem("supplierDashboardActiveTab");
    }
  }, []);

  useEffect(() => {
    // Load supplier profile
    const profileData = localStorage.getItem("supplierProfile");
    const profile =
      profileData && profileData !== "undefined" ? JSON.parse(profileData) : {};
    setSupplierProfile(profile);

    // Load supplier facilities
    if (user?.email) {
      const facilitiesData = localStorage.getItem(
        `supplier_facilities_${user.email.toLowerCase()}`,
      );
      const userFacilities =
        facilitiesData && facilitiesData !== "undefined"
          ? JSON.parse(facilitiesData)
          : [];

      // If no facilities, use sample data for MVP demo
      if (userFacilities.length === 0) {
        setFacilities(SAMPLE_DATA.facilities);
      } else {
        setFacilities(userFacilities);
      }
    } else {
      // For MVP demo when no user logged in
      setFacilities(SAMPLE_DATA.facilities);
    }

    // Load quotes (or use sample data)
    const usersData = localStorage.getItem("registeredUsers");
    const allUsers =
      usersData && usersData !== "undefined" ? JSON.parse(usersData) : {};
    const allQuotes = [];
    Object.keys(allUsers).forEach((email) => {
      const quotesData = localStorage.getItem(`user_quotes_${email}`);
      const userQuotes =
        quotesData && quotesData !== "undefined" ? JSON.parse(quotesData) : [];
      allQuotes.push(...userQuotes);
    });
    setQuotes(allQuotes);
  }, [user]);

  // Handle approving a booking
  const handleApproveBooking = (request) => {
    // Convert pending request to active booking
    const newBooking = {
      id: request.id.replace("RQ-", "BK-"),
      customer: request.customer,
      facility: "Oakland Cold Storage Facility", // Default to first facility
      capacity: request.requestedCapacity,
      startDate: new Date().toISOString(),
      revenue: request.estimatedRevenue,
      temperature: request.temperature,
      productType: request.productType,
    };

    // Remove from pending and add to active
    setPendingRequests((prev) => prev.filter((r) => r.id !== request.id));
    setActiveBookings((prev) => [newBooking, ...prev]);
  };

  // Calculate stats from state
  const totalCapacity = SAMPLE_DATA.facilities.reduce(
    (sum, f) => sum + f.capacity,
    0,
  );
  const totalOccupied = SAMPLE_DATA.facilities.reduce(
    (sum, f) => sum + f.occupied,
    0,
  );
  const occupancyRate = Math.round((totalOccupied / totalCapacity) * 100);
  const monthlyRevenue = activeBookings.reduce((sum, b) => sum + b.revenue, 0);
  const availableSpace = totalCapacity - totalOccupied;

  // Handle metric card clicks
  const handleMetricClick = (metricLabel) => {
    switch (metricLabel) {
      case "Capacity & Occupancy":
        // Navigate to supplier account page for facilities management
        navigate("/supplier/account");
        break;
      case "Monthly Revenue":
      case "Pending Requests":
        // Switch to pending revenue tab
        setActiveTab("pending");
        window.scrollTo({ top: 0, behavior: "smooth" });
        break;
      case "Active Bookings":
        // Switch to bookings tab, active subtab
        setActiveTab("bookings");
        setBookingSubTab("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
        break;
      default:
        break;
    }
  };

  const tabs = [
    { id: "pending", label: "Pending Revenue", icon: DollarSign },
    { id: "bookings", label: "Bookings", icon: Package },
    { id: "products", label: "Products", icon: Warehouse },
  ];

  // Get supplier name from profile or user
  const supplierName =
    supplierProfile?.companyName || user?.company || "Demo Cold Storage Co.";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.gray[50],
        paddingTop: "80px",
      }}
    >
      <div style={{ maxWidth: "1600px", margin: "0 auto", padding: "2.5rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <h1
            style={{
              fontSize: "2.25rem",
              fontWeight: 800,
              color: colors.gray[700],
            }}
          >
            {supplierName}
          </h1>
          <p
            style={{
              color: colors.gray[600],
              fontSize: "1rem",
              marginTop: "0.5rem",
            }}
          >
            Manage your facilities and maximize your revenue
          </p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            marginBottom: "2rem",
            overflowX: "auto",
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: isActive ? colors.sunglow : colors.white,
                  color: isActive ? colors.oxfordBlue : colors.gray[600],
                  border: isActive ? "none" : `2px solid ${colors.gray[200]}`,
                  padding: "1rem 1.75rem",
                  borderRadius: "1rem",
                  fontWeight: isActive ? 800 : 600,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.625rem",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  whiteSpace: "nowrap",
                  boxShadow: isActive
                    ? "0 8px 16px rgba(252, 202, 65, 0.4)"
                    : "0 2px 4px rgba(0,0,0,0.05)",
                  transform: isActive
                    ? "translateY(-2px) scale(1.02)"
                    : "translateY(0)",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.sunglow;
                    e.currentTarget.style.color = colors.oxfordBlue;
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0,0,0,0.1)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.gray[200];
                    e.currentTarget.style.color = colors.gray[600];
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 2px 4px rgba(0,0,0,0.05)";
                  }
                }}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "pending" && (
            <PendingRevenueTab
              facilities={SAMPLE_DATA.facilities}
              monthlyRevenue={monthlyRevenue}
              occupancyRate={occupancyRate}
              pendingRequests={pendingRequests}
              activeBookings={activeBookings}
              onApproveBooking={handleApproveBooking}
            />
          )}

          {activeTab === "bookings" && (
            <BookingsTab
              activeBookings={activeBookings}
              pendingRequests={pendingRequests}
              closedBookings={closedBookings}
              onApproveBooking={handleApproveBooking}
              initialSubTab={bookingSubTab}
              onSubTabChange={setBookingSubTab}
            />
          )}

          {activeTab === "products" && <ProductsTab />}
        </div>
      </div>
    </div>
  );
}

// Pending Revenue Tab Component
function PendingRevenueTab({
  facilities,
  monthlyRevenue,
  occupancyRate,
  pendingRequests,
  activeBookings,
  onApproveBooking,
}) {
  const pendingRevenue = pendingRequests.reduce(
    (sum, r) => sum + r.estimatedRevenue,
    0,
  );
  const potentialTotalRevenue = monthlyRevenue + pendingRevenue;
  const growthRate = 23; // % growth month over month
  const newCustomersThisMonth = 2;

  return (
    <div>
      {/* Revenue Opportunity Hero Card */}
      <div
        style={{
          background: `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.iceCyan} 100%)`,
          padding: "2rem",
          borderRadius: "1rem",
          marginBottom: "2rem",
          boxShadow: "0 8px 24px rgba(252, 202, 65, 0.4)",
          border: `3px solid ${colors.sunglow}`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "start",
            flexWrap: "wrap",
            gap: "2rem",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "0.875rem",
                fontWeight: 700,
                color: colors.gray[700],
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "0.5rem",
              }}
            >
              Revenue Opportunity
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  fontSize: "3rem",
                  fontWeight: 900,
                  color: colors.gray[800],
                }}
              >
                ${Math.round(pendingRevenue / 1000)}K
              </div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  color: colors.gray[700],
                }}
              >
                in pending requests
              </div>
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
            >
              <div
                style={{
                  background: colors.white,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  color: colors.gray[800],
                }}
              >
                Current: ${Math.round(monthlyRevenue / 1000)}K/mo
              </div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 800,
                  color: colors.gray[700],
                }}
              >
                →
              </div>
              <div
                style={{
                  background: colors.polynesianBlue,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  color: colors.white,
                }}
              >
                Potential: ${Math.round(potentialTotalRevenue / 1000)}K/mo
              </div>
            </div>
          </div>
          <div
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              padding: "1.5rem",
              borderRadius: "0.75rem",
              minWidth: "200px",
            }}
          >
            <div
              style={{
                fontSize: "0.875rem",
                fontWeight: 700,
                color: colors.gray[600],
                marginBottom: "0.5rem",
              }}
            >
              Growth This Month
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <TrendingUp size={32} color={colors.arcticTeal} strokeWidth={3} />
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 900,
                  color: colors.arcticTeal,
                }}
              >
                +{growthRate}%
              </div>
            </div>
            <div
              style={{
                fontSize: "0.75rem",
                color: colors.gray[600],
                marginTop: "0.5rem",
              }}
            >
              {newCustomersThisMonth} new customers this month
            </div>
          </div>
        </div>
      </div>

      {/* Pending Requests - Quick Actions */}
      <div style={{ marginBottom: "2rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: 700,
              color: colors.gray[800],
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                background: `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.iceCyan} 100%)`,
                borderRadius: "0.5rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(252, 202, 65, 0.4)",
              }}
            >
              <Zap
                size={20}
                color={colors.white}
                strokeWidth={2.5}
                fill={colors.white}
              />
            </div>
            Pending Requests - Act Now!
          </h3>
          <div
            style={{
              background: colors.sunglow,
              color: colors.oxfordBlue,
              padding: "0.5rem 1rem",
              borderRadius: "9999px",
              fontSize: "0.875rem",
              fontWeight: 700,
            }}
          >
            {pendingRequests.length} waiting for approval
          </div>
        </div>

        <div style={{ display: "grid", gap: "1rem" }}>
          {pendingRequests.map((request, index) => (
            <div
              key={index}
              style={{
                background: colors.white,
                padding: "1.5rem",
                borderRadius: "0.75rem",
                border: `3px solid ${colors.sunglow}`,
                boxShadow: "0 4px 12px rgba(252, 202, 65, 0.2)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(252, 202, 65, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(252, 202, 65, 0.2)";
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: "1rem",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        color: colors.gray[800],
                      }}
                    >
                      {request.customer}
                    </h4>
                    <span
                      style={{
                        background: colors.sunglow,
                        color: colors.oxfordBlue,
                        padding: "0.375rem 0.875rem",
                        borderRadius: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: 800,
                      }}
                    >
                      ${(request.estimatedRevenue / 1000).toFixed(1)}K/month
                    </span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: "1rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Capacity Needed
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {request.requestedCapacity}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Duration
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {request.duration}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Temperature
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {request.temperature}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Product
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {request.productType}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: colors.gray[500] }}>
                    Requested{" "}
                    {new Date(request.requestDate).toLocaleDateString()} • ID:{" "}
                    {request.id}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  paddingTop: "1rem",
                  borderTop: `2px solid ${colors.gray[200]}`,
                }}
              >
                <button
                  onClick={() => onApproveBooking(request)}
                  style={{
                    flex: 1,
                    padding: "1rem 1.5rem",
                    background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                    color: colors.white,
                    border: "none",
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 800,
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.75rem",
                    boxShadow: "0 4px 12px rgba(17, 71, 134, 0.4)",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.03)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 20px rgba(17, 71, 134, 0.5)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(17, 71, 134, 0.4)";
                  }}
                >
                  <CheckCircle size={24} strokeWidth={2.5} />
                  Approve Booking
                </button>
                <button
                  style={{
                    padding: "1rem 1.5rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[300]}`,
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.sunglow;
                    e.currentTarget.style.color = colors.gray[800];
                    e.currentTarget.style.borderColor = colors.sunglow;
                    e.currentTarget.style.transform = "scale(1.03)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.white;
                    e.currentTarget.style.color = colors.gray[700];
                    e.currentTarget.style.borderColor = colors.gray[300];
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Edit2 size={20} />
                  Revise Terms
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Growth Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            background: colors.white,
            padding: "1.5rem",
            borderRadius: "0.75rem",
            border: `2px solid ${colors.polynesianBlue}40`,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                borderRadius: "0.75rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp size={24} color={colors.white} strokeWidth={2.5} />
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: colors.gray[500],
                  marginBottom: "0.25rem",
                }}
              >
                Revenue Growth
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: colors.polynesianBlue,
                }}
              >
                +23%
              </div>
            </div>
          </div>
          <div style={{ fontSize: "0.875rem", color: colors.gray[600] }}>
            Your revenue grew this month via Hendries marketplace
          </div>
        </div>

        <div
          style={{
            background: colors.white,
            padding: "1.5rem",
            borderRadius: "0.75rem",
            border: `2px solid ${colors.sunglow}40`,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                background: `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.iceCyan} 100%)`,
                borderRadius: "0.75rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Users size={24} color={colors.white} strokeWidth={2.5} />
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: colors.gray[500],
                  marginBottom: "0.25rem",
                }}
              >
                New Customers
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: colors.sunglow,
                }}
              >
                +2
              </div>
            </div>
          </div>
          <div style={{ fontSize: "0.875rem", color: colors.gray[600] }}>
            New customers discovered your facilities through Hendries this month
          </div>
        </div>

        <div
          style={{
            background: colors.white,
            padding: "1.5rem",
            borderRadius: "0.75rem",
            border: `2px solid ${colors.polynesianBlue}40`,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                borderRadius: "0.75rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BarChart3 size={24} color={colors.white} strokeWidth={2.5} />
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: colors.gray[500],
                  marginBottom: "0.25rem",
                }}
              >
                Fill Rate
              </div>
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: colors.polynesianBlue,
                }}
              >
                75%
              </div>
            </div>
          </div>
          <div style={{ fontSize: "0.875rem", color: colors.gray[600] }}>
            Filling empty space faster than ever
          </div>
        </div>
      </div>
    </div>
  );
}

// Bookings Tab Component
function BookingsTab({
  activeBookings,
  pendingRequests,
  closedBookings,
  initialSubTab = "active",
  onSubTabChange,
}) {
  const [bookingTab, setBookingTab] = useState(initialSubTab);

  // Update local state when parent changes the tab
  React.useEffect(() => {
    setBookingTab(initialSubTab);
  }, [initialSubTab]);

  // Notify parent when tab changes
  const handleTabChange = (newTab) => {
    setBookingTab(newTab);
    if (onSubTabChange) {
      onSubTabChange(newTab);
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: 700,
            color: colors.gray[800],
          }}
        >
          Bookings Management
        </h2>
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            background: colors.gray[100],
            padding: "0.375rem",
            borderRadius: "0.5rem",
          }}
        >
          {[
            { id: "active", label: `Active (${activeBookings.length})` },
            { id: "closed", label: `Closed (${closedBookings.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              style={{
                padding: "0.5rem 1rem",
                background:
                  bookingTab === tab.id ? colors.sunglow : "transparent",
                color:
                  bookingTab === tab.id ? colors.oxfordBlue : colors.gray[600],
                fontWeight: 700,
                fontSize: "0.875rem",
                border: "none",
                borderRadius: "0.375rem",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Bookings */}
      {bookingTab === "active" && (
        <div style={{ display: "grid", gap: "1rem" }}>
          {activeBookings.map((booking, index) => (
            <div
              key={index}
              style={{
                background: colors.white,
                padding: "1.5rem",
                borderRadius: "0.75rem",
                border: `3px solid ${colors.polynesianBlue}`,
                boxShadow: "0 4px 12px rgba(17, 71, 134, 0.2)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(17, 71, 134, 0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(17, 71, 134, 0.2)";
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: "1rem",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        color: colors.gray[800],
                      }}
                    >
                      {booking.customer}
                    </h4>
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                        color: colors.white,
                        padding: "0.375rem 0.875rem",
                        borderRadius: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: 800,
                        boxShadow: "0 2px 8px rgba(17, 71, 134, 0.3)",
                      }}
                    >
                      ${(booking.revenue / 1000).toFixed(1)}K/month
                    </span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: "1rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Facility
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.facility}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Capacity
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.capacity}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Temperature
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.temperature}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Product Type
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.productType}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: colors.gray[500] }}>
                    Started {new Date(booking.startDate).toLocaleDateString()} •
                    ID: {booking.id}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  paddingTop: "1rem",
                  borderTop: `2px solid ${colors.gray[200]}`,
                }}
              >
                <button
                  style={{
                    flex: 1,
                    padding: "0.75rem 1.5rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[300]}`,
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.gray[50];
                    e.currentTarget.style.borderColor = colors.gray[400];
                    e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.white;
                    e.currentTarget.style.borderColor = colors.gray[300];
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Activity size={20} />
                  View Details
                </button>
                <button
                  style={{
                    padding: "0.75rem 1.25rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[300]}`,
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.gray[50];
                    e.currentTarget.style.borderColor = colors.gray[400];
                    e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.white;
                    e.currentTarget.style.borderColor = colors.gray[300];
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Edit2 size={18} />
                  Modify
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Closed Bookings */}
      {bookingTab === "closed" && (
        <div style={{ display: "grid", gap: "1rem" }}>
          {closedBookings.map((booking, index) => (
            <div
              key={index}
              style={{
                background: colors.white,
                padding: "1.5rem",
                borderRadius: "0.75rem",
                border: `3px solid ${colors.gray[300]}`,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 0, 0, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.08)";
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: "1rem",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        color: colors.gray[800],
                      }}
                    >
                      {booking.customer}
                    </h4>
                    <span
                      style={{
                        background: colors.gray[200],
                        color: colors.gray[700],
                        padding: "0.375rem 0.875rem",
                        borderRadius: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: 800,
                      }}
                    >
                      Completed
                    </span>
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${colors.gray[600]} 0%, ${colors.gray[500]} 100%)`,
                        color: colors.white,
                        padding: "0.375rem 0.875rem",
                        borderRadius: "0.5rem",
                        fontSize: "0.875rem",
                        fontWeight: 800,
                        marginLeft: "auto",
                      }}
                    >
                      ${(booking.totalRevenue / 1000).toFixed(1)}K total
                    </span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: "1rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Facility
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.facility}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Capacity
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.capacity}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Duration
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {booking.duration}
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: colors.gray[500],
                          marginBottom: "0.25rem",
                        }}
                      >
                        Completed
                      </div>
                      <div style={{ fontWeight: 700, color: colors.gray[800] }}>
                        {new Date(booking.completedDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: colors.gray[500] }}>
                    Booking ID: {booking.id}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  paddingTop: "1rem",
                  borderTop: `2px solid ${colors.gray[200]}`,
                }}
              >
                <button
                  style={{
                    flex: 1,
                    padding: "0.75rem 1.5rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[300]}`,
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.gray[50];
                    e.currentTarget.style.borderColor = colors.gray[400];
                    e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.white;
                    e.currentTarget.style.borderColor = colors.gray[300];
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Activity size={20} />
                  View History
                </button>
                <button
                  style={{
                    padding: "0.75rem 1.25rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[300]}`,
                    borderRadius: "0.75rem",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.gray[50];
                    e.currentTarget.style.borderColor = colors.gray[400];
                    e.currentTarget.style.transform = "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.white;
                    e.currentTarget.style.borderColor = colors.gray[300];
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <BarChart3 size={18} />
                  Analytics
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Utility Component
function StatItem({ label, value }) {
  return (
    <div>
      <div
        style={{
          fontSize: "0.75rem",
          color: colors.gray[500],
          marginBottom: "0.25rem",
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontWeight: 700,
          color: colors.gray[800],
          fontSize: "0.875rem",
        }}
      >
        {value}
      </div>
    </div>
  );
}

