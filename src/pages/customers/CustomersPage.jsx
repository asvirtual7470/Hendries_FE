import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Zap,
  Shield,
  Package,
} from "lucide-react";
import { colors } from "../../constants";
import HendriesSearchSection from "../../components/customers/HendriesSearchSection";

const accessKey = import.meta.env.VITE_WEB3FORMS_API_KEY;


/* ════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════ */
export default function CustomersPage() {
  const navigate = useNavigate();
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [customerInquiry, setCustomerInquiry] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    location: "",
    storageType: "",
    capacity: "",
    duration: "",
    additionalInfo: "",
  });

  const handleReserveProduct = function (company, productOrProducts) {
    const products = Array.isArray(productOrProducts)
      ? productOrProducts.filter(Boolean)
      : [productOrProducts].filter(Boolean);
    if (products.length === 0) return;
    const firstProduct = products[0];
    const detailsText = products
      .map(function (p, i) {
        return (
          i +
          1 +
          ". Product: " +
          ((p && p.name) || "N/A") +
          "\n" +
          "   Category: " +
          ((p && p.category) || "N/A") +
          "\n" +
          "   Product Type: " +
          ((p && p.productType) || "N/A") +
          "\n" +
          "   Location: " +
          ((p && p.location) || "N/A")
        );
      })
      .join("\n\n");
    setCustomerInquiry(function (prev) {
      return Object.assign({}, prev, {
        company: (company && company.name) || prev.company,
        location:
          firstProduct &&
          firstProduct.location &&
          firstProduct.location !== "Location unavailable"
            ? firstProduct.location
            : prev.location,
        storageType:
          firstProduct &&
          firstProduct.productType &&
          firstProduct.productType !== "N/A"
            ? firstProduct.productType
          : prev.storageType,
        additionalInfo:
          "Selected Products (" + products.length + "):\n\n" + detailsText,
      });
    });
    console.log(products[0])

    if (products && products.length) {
      if (products[0].category === "Cold Storage Transport") {
        products[0].category = 'Cold Trucking Rental'
      }
      else if (products[0].category === "Portable Cold Storage") {
        products[0].category ='Portable Cold Container'
      }

    }
    navigate("/customers/reservation-qa", {
      state: { vendor: company || null, products },
    });
  };

  const handleCustomerInquiry = async function (e) {
    e.preventDefault();
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          to_email: "customers@hendries.co",
          botcheck: "",
          name: customerInquiry.name,
          email: customerInquiry.email,
          formType: "Customer Inquiry",
          message:
            "Name: " +
            customerInquiry.name +
            "\nEmail: " +
            customerInquiry.email +
            "\nPhone: " +
            customerInquiry.phone +
            "\nCompany: " +
            customerInquiry.company +
            "\nLocation: " +
            customerInquiry.location +
            "\nStorage Type: " +
            customerInquiry.storageType +
            "\nCapacity: " +
            customerInquiry.capacity +
            "\nDuration: " +
            customerInquiry.duration +
            "\n\nAdditional Info:\n" +
            customerInquiry.additionalInfo,
        }),
      });
      if (response.ok) {
        alert("Thank you! We will contact you shortly with available options.");
        setCustomerInquiry({
          name: "",
          email: "",
          phone: "",
          company: "",
          location: "",
          storageType: "",
          capacity: "",
          duration: "",
          additionalInfo: "",
        });
        setShowCustomerForm(false);
      } else {
        alert("There was an issue. Please try again.");
      }
    } catch (_) {
      alert("There was an issue. Please try again.");
    }
  };

  const setField = function (field) {
    return function (e) {
      setCustomerInquiry(function (prev) {
        return Object.assign({}, prev, { [field]: e.target.value });
      });
    };
  };

  return (
    <div style={{ paddingTop: "80px" }}>
      <section
        style={{ padding: "2rem 1.5rem 1rem", backgroundColor: colors.white }}
      >
        <div style={{ maxWidth: "1180px", margin: "0 auto", width: "100%" }}>
          <HendriesSearchSection onReserveProduct={handleReserveProduct} />
        </div>
      </section>

      <section
        style={{ padding: "5rem 1.5rem", backgroundColor: colors.white }}
      >
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <div style={{ display: "inline-block", marginBottom: "1rem" }}>
              <span
                style={{
                  backgroundColor: colors.polynesianBlue,
                  color: colors.white,
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  padding: "0.5rem 1rem",
                  borderRadius: "9999px",
                }}
              >
                For Businesses Needing Cold Storage
              </span>
            </div>
            <h2
              style={{
                fontSize: "2.5rem",
                fontWeight: 900,
                color: colors.oxfordBlue,
                marginBottom: "1rem",
              }}
            >
              Stop Wasting Time. Prevent Spoilage. Save Money.
            </h2>
            <p
              style={{
                fontSize: "1.25rem",
                color: "#6b7280",
                maxWidth: "48rem",
                margin: "0 auto",
              }}
            >
              The cold storage industry is stuck in the past with phone calls
              and weeks of negotiation. Hendrie's brings you into the future.
            </p>
          </div>

          <div
            className="hero-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "2.5rem",
              marginBottom: "4rem",
            }}
          >
            <div
              className="hover-lift"
              style={{
                position: "relative",
                backgroundColor: colors.white,
                borderRadius: "1.25rem",
                padding: "2.5rem",
                boxShadow: "0 20px 40px -10px rgba(0,0,0,0.15)",
                overflow: "hidden",
                border: "2px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "#f3f4f6",
                  padding: "0.5rem 1.25rem",
                  borderRadius: "0.5rem",
                  marginBottom: "1.5rem",
                  border: "1px solid #e5e7eb",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 900,
                    color: "#6b7280",
                    margin: 0,
                  }}
                >
                  The Old Way
                </h3>
              </div>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.25rem",
                }}
              >
                {[
                  "Days of phone tag trying to find availability",
                  "No real-time capacity visibility",
                  "Archaic email and fax-based fulfillment",
                  "Weeks to finalize contracts and billing",
                  "Billions lost to spoilage during emergencies",
                  "No backup options when supply is limited",
                ].map(function (item, idx) {
                  return (
                    <li
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "1rem",
                      }}
                    >
                      <div
                        style={{
                          width: "1.5rem",
                          height: "1.5rem",
                          backgroundColor: "#f3f4f6",
                          borderRadius: "0.25rem",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "0.25rem",
                          border: "1.5px solid #d1d5db",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "#9ca3af",
                            fontWeight: 900,
                          }}
                        >
                          ✗
                        </span>
                      </div>
                      <span
                        style={{
                          color: "#6b7280",
                          fontSize: "1rem",
                          lineHeight: 1.6,
                          fontWeight: 500,
                        }}
                      >
                        {item}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div
              className="hover-lift"
              style={{
                position: "relative",
                background:
                  "linear-gradient(135deg," +
                  colors.polynesianBlue +
                  " 0%," +
                  colors.oxfordBlue +
                  " 100%)",
                borderRadius: "1.25rem",
                padding: "2.5rem",
                boxShadow: "0 20px 40px -10px rgba(17,71,134,0.3)",
                overflow: "hidden",
                border: "2px solid " + colors.polynesianBlue,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  background:
                    "linear-gradient(135deg," +
                    colors.sunglow +
                    " 0%," +
                    colors.xanthous +
                    " 100%)",
                  padding: "0.5rem 1.25rem",
                  borderRadius: "0.5rem",
                  marginBottom: "1.5rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 900,
                    color: colors.oxfordBlue,
                    margin: 0,
                  }}
                >
                  The Hendrie's Way
                </h3>
              </div>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.25rem",
                }}
              >
                {[
                  "Search 5,000+ facilities in seconds",
                  "Real-time availability and pricing",
                  "Book and pay in minutes, not weeks",
                  "Smart contracts automate everything",
                  "Emergency access during power outages",
                  "AI finds alternatives when supply is tight",
                ].map(function (item, idx) {
                  return (
                    <li
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "1rem",
                      }}
                    >
                      <div
                        style={{
                          width: "1.5rem",
                          height: "1.5rem",
                          backgroundColor: colors.sunglow,
                          borderRadius: "0.25rem",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "0.25rem",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: colors.oxfordBlue,
                            fontWeight: 900,
                          }}
                        >
                          ✓
                        </span>
                      </div>
                      <span
                        style={{
                          color: colors.white,
                          fontSize: "1rem",
                          lineHeight: 1.6,
                          fontWeight: 500,
                        }}
                      >
                        {item}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div style={{ marginBottom: "4rem" }}>
            <h3
              style={{
                fontSize: "2rem",
                fontWeight: 900,
                color: colors.oxfordBlue,
                marginBottom: "2.5rem",
                textAlign: "center",
              }}
            >
              Everything You Need in One Platform
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
                gap: "2rem",
              }}
            >
              {[
                {
                  icon: Search,
                  title: "Search & Compare",
                  desc: "Filter by location, products, temperature range, capacity, and price.",
                  features: [
                    "Temperature: Freezer, refrigerated, blast freezer",
                    "Warehouse Capacity: From 1,000 to 20,000+ sq ft",
                    "Location-based search",
                    "Product & price comparison",
                    "Logistics and transportation",
                  ],
                },
                {
                  icon: Zap,
                  title: "Book Instantly",
                  desc: "No more weeks of contract negotiations. Smart contracts handle reservations.",
                  features: [
                    "Book in minutes, not days",
                    "Automated contract generation",
                    "Secure payment processing",
                    "Instant confirmation",
                  ],
                },
                {
                  icon: Shield,
                  title: "Emergency Access",
                  desc: "24/7 emergency cold storage access to protect your goods.",
                  features: [
                    "24/7 emergency booking",
                    "AI-powered capacity finder",
                    "Backup power options",
                    "Disaster recovery solutions",
                    "Zero-trust privacy model",
                  ],
                },
                {
                  icon: Package,
                  title: "Manage Everything",
                  desc: "Track all your storage locations, inventory, payments, and contracts.",
                  features: [
                    "Multi-location management",
                    "Inventory tracking",
                    "Payment history",
                    "AI-powered recommendations",
                    "Immutable record keeping",
                  ],
                },
              ].map(function (item, idx) {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="hover-lift"
                    style={{
                      position: "relative",
                      background:
                        "linear-gradient(135deg," +
                        colors.white +
                        " 0%," +
                        colors.aliceBlue +
                        " 100%)",
                      borderRadius: "1.25rem",
                      padding: "2rem",
                      boxShadow: "0 10px 30px -5px rgba(17,71,134,0.15)",
                      border: "2px solid " + colors.polynesianBlue + "40",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: "4rem",
                        height: "4rem",
                        background:
                          "linear-gradient(135deg," +
                          colors.polynesianBlue +
                          " 0%," +
                          colors.oxfordBlue +
                          " 100%)",
                        borderRadius: "0.75rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "1.5rem",
                      }}
                    >
                      <Icon size={28} style={{ color: colors.sunglow }} />
                    </div>
                    <h4
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        marginBottom: "1rem",
                      }}
                    >
                      {item.title}
                    </h4>
                    <p
                      style={{
                        color: "#4b5563",
                        lineHeight: 1.7,
                        marginBottom: "1.5rem",
                        fontSize: "0.95rem",
                      }}
                    >
                      {item.desc}
                    </p>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                      {item.features.map(function (f, fi) {
                        return (
                          <li
                            key={fi}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "0.75rem",
                              marginBottom: "0.75rem",
                            }}
                          >
                            <div
                              style={{
                                width: "1.25rem",
                                height: "1.25rem",
                                backgroundColor: colors.sunglow,
                                borderRadius: "0.25rem",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                                marginTop: "0.125rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  color: colors.oxfordBlue,
                                  fontWeight: 900,
                                }}
                              >
                                ✓
                              </span>
                            </div>
                            <span
                              style={{
                                fontSize: "0.9rem",
                                color: "#6b7280",
                                lineHeight: 1.5,
                              }}
                            >
                              {f}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              position: "relative",
              background:
                "linear-gradient(135deg," +
                colors.polynesianBlue +
                " 0%," +
                colors.oxfordBlue +
                " 100%)",
              borderRadius: "1.5rem",
              padding: "3rem",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
                <div
                  style={{
                    display: "inline-block",
                    backgroundColor: colors.sunglow,
                    color: colors.oxfordBlue,
                    fontSize: "0.75rem",
                    fontWeight: 900,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    padding: "0.5rem 1rem",
                    borderRadius: "9999px",
                    marginBottom: "1rem",
                  }}
                >
                  For Customers
                </div>
                <h3
                  style={{
                    fontSize: "2rem",
                    fontWeight: 900,
                    color: colors.white,
                    marginBottom: "1rem",
                  }}
                >
                  Transparent Pricing, No Surprises
                </h3>
                <p
                  style={{
                    fontSize: "1.125rem",
                    color: "#d1d5db",
                    lineHeight: 1.7,
                    maxWidth: "42rem",
                    margin: "0 auto",
                  }}
                >
                  Compare rates across thousands of facilities. See exactly what
                  you'll pay before you book.
                </p>
              </div>
              <div
                className="hero-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "2.5rem",
                  alignItems: "center",
                }}
              >
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.25rem",
                  }}
                >
                  {[
                    "Real-time pricing from all suppliers",
                    "Side-by-side rate comparisons",
                    "Volume discounts automatically applied",
                    "Long-term agreements available",
                  ].map(function (item, idx) {
                    return (
                      <li
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            width: "1.75rem",
                            height: "1.75rem",
                            backgroundColor: colors.sunglow,
                            borderRadius: "0.375rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              color: colors.oxfordBlue,
                              fontWeight: 900,
                              fontSize: "0.85rem",
                            }}
                          >
                            ✓
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: "1.05rem",
                            fontWeight: 500,
                            color: colors.white,
                          }}
                        >
                          {item}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div
                  className="hover-lift"
                  style={{
                    backgroundColor: colors.white,
                    borderRadius: "1.25rem",
                    padding: "2.5rem",
                    boxShadow: "0 20px 40px -10px rgba(0,0,0,0.4)",
                    border: "3px solid " + colors.sunglow,
                  }}
                >
                  <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                    <div
                      style={{
                        display: "inline-block",
                        background:
                          "linear-gradient(135deg," +
                          colors.polynesianBlue +
                          " 0%," +
                          colors.oxfordBlue +
                          " 100%)",
                        color: colors.white,
                        fontSize: "0.75rem",
                        fontWeight: 900,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        padding: "0.5rem 1rem",
                        borderRadius: "9999px",
                        marginBottom: "0.75rem",
                      }}
                    >
                      Example Cost
                    </div>
                    <div
                      style={{
                        fontSize: "1.125rem",
                        fontWeight: 700,
                        color: colors.oxfordBlue,
                      }}
                    >
                      100 Pallets • Freezer • Boston Area
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "1rem",
                      marginBottom: "2rem",
                    }}
                  >
                    {[
                      { label: "Average Rate", value: "$25-35/pallet" },
                      { label: "Total Monthly", value: "$2,500-3,500" },
                      { label: "Setup Time", value: "Book in 10 minutes" },
                    ].map(function (item, idx) {
                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            padding: "1rem",
                            background:
                              "linear-gradient(135deg," +
                              colors.aliceBlue +
                              " 0%," +
                              colors.white +
                              " 100%)",
                            borderRadius: "0.5rem",
                            border: "1px solid " + colors.polynesianBlue + "20",
                          }}
                        >
                          <span style={{ color: "#6b7280", fontWeight: 600 }}>
                            {item.label}:
                          </span>
                          <span
                            style={{
                              fontWeight: 900,
                              color: colors.polynesianBlue,
                            }}
                          >
                            {item.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className="hover-scale hover-glow"
                    onClick={function () {
                      setShowCustomerForm(true);
                    }}
                    style={{
                      width: "100%",
                      padding: "1rem",
                      background:
                        "linear-gradient(135deg," +
                        colors.polynesianBlue +
                        " 0%," +
                        colors.oxfordBlue +
                        " 100%)",
                      color: colors.white,
                      fontWeight: 700,
                      fontSize: "1.05rem",
                      borderRadius: "0.5rem",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    Reserve Storage Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showCustomerForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: "1.5rem",
          }}
          onClick={function () {
            setShowCustomerForm(false);
          }}
        >
          <div
            style={{
              backgroundColor: colors.white,
              borderRadius: "1rem",
              padding: "2.5rem",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 900,
                  color: colors.oxfordBlue,
                }}
              >
                Request Storage Quote
              </h3>
              <button
                onClick={function () {
                  setShowCustomerForm(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "1.5rem",
                  color: "#6b7280",
                }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCustomerInquiry}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <input
                  required
                  type="text"
                  placeholder="Full Name *"
                  value={customerInquiry.name}
                  onChange={setField("name")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                />
                <input
                  required
                  type="email"
                  placeholder="Email *"
                  value={customerInquiry.email}
                  onChange={setField("email")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <input
                  required
                  type="tel"
                  placeholder="Phone *"
                  value={customerInquiry.phone}
                  onChange={setField("phone")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={customerInquiry.company}
                  onChange={setField("company")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                />
              </div>
              <input
                required
                type="text"
                placeholder="Location/ZIP Code *"
                value={customerInquiry.location}
                onChange={setField("location")}
                style={{
                  padding: "0.75rem",
                  border: "2px solid #e5e7eb",
                  borderRadius: "0.5rem",
                  fontSize: "1rem",
                  marginBottom: "1rem",
                  width: "100%",
                  boxSizing: "border-box",
                }}
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <select
                  required
                  value={customerInquiry.storageType}
                  onChange={setField("storageType")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                >
                  <option value="">Storage Type *</option>
                  <option value="freezer">Freezer</option>
                  <option value="refrigerated">Refrigerated</option>
                  <option value="blast-freezer">Blast Freezer</option>
                </select>
                <select
                  required
                  value={customerInquiry.capacity}
                  onChange={setField("capacity")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                >
                  <option value="">Capacity *</option>
                  <option value="1000">1,000 sq ft</option>
                  <option value="5000">5,000 sq ft</option>
                  <option value="10000">10,000 sq ft</option>
                  <option value="20000+">20,000+ sq ft</option>
                </select>
                <select
                  required
                  value={customerInquiry.duration}
                  onChange={setField("duration")}
                  style={{
                    padding: "0.75rem",
                    border: "2px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "1rem",
                  }}
                >
                  <option value="">Duration *</option>
                  <option value="1">1 Month</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12+">12+ Months</option>
                </select>
              </div>
              <textarea
                placeholder="Additional Requirements (optional)"
                value={customerInquiry.additionalInfo}
                onChange={setField("additionalInfo")}
                rows="3"
                style={{
                  padding: "0.75rem",
                  border: "2px solid #e5e7eb",
                  borderRadius: "0.5rem",
                  fontSize: "1rem",
                  width: "100%",
                  marginBottom: "1.5rem",
                  fontFamily: "'Lato',sans-serif",
                  boxSizing: "border-box",
                }}
              />
              <button
                type="submit"
                className="hover-scale"
                style={{
                  width: "100%",
                  padding: "1rem",
                  backgroundColor: colors.polynesianBlue,
                  color: colors.white,
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  borderRadius: "0.5rem",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
