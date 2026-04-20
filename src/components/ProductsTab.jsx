import React, { useState, useEffect } from "react";
import axios from "axios";
import { Eye, Trash2, X, AlertCircle, Package, Edit2, MapPin } from "lucide-react";
import { colors } from "../constants";
import SupplierProduct from "../pages/suppliers/SupplierProduct";

// Helper function to format uppercase strings with underscores to title case
const formatDisplayText = (text) => {
  if (!text) return "N/A";
  return text
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const InfoItem = ({ label, value }) => {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div style={{ background: "#f9fafb", padding: "0.75rem", borderRadius: "0.6rem", border: "1px solid #e5e7eb" }}>
      <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{label}</div>
      <div style={{ fontSize: "0.9rem", fontWeight: 700, color: colors.oxfordBlue }}>{String(value)}</div>
    </div>
  );
};

const TagList = ({ label, items }) => {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (list.length === 0) return null;
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      {label && <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.4rem" }}>{label}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        {list.map((item, i) => (
          <span key={i} style={{ background: `${colors.polynesianBlue}15`, color: colors.polynesianBlue, padding: "0.2rem 0.6rem", borderRadius: "0.4rem", fontSize: "0.8rem", fontWeight: 600 }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

const ViewSection = ({ title, children }) => (
  <div style={{ marginBottom: "1.5rem" }}>
    <div style={{ fontSize: "0.7rem", fontWeight: 900, color: colors.oxfordBlue, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.8rem", paddingBottom: "0.5rem", borderBottom: `2px solid #e5e7eb` }}>
      {title}
    </div>
    {children}
  </div>
);

const InfoGrid = ({ children }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "0.6rem" }}>
    {children}
  </div>
);

function DescriptionTooltip({ text }) {
  const [visible, setVisible] = React.useState(false);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  if (!text) return <span style={{ color: "#cbd5e1", fontStyle: "italic" }}>—</span>;
  return (
    <div style={{ position: "relative", display: "inline-block", width: "100%" }}
      onMouseEnter={(e) => { setPos({ x: e.clientX, y: e.clientY }); setVisible(true); }}
      onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setVisible(false)}
    >
      <span style={{ display: "block", whiteSpace: "nowrap", cursor: "default" }}>
        {text.length > 20 ? text.slice(0, 20) + "…" : text}
      </span>
      {visible && (
        <div style={{
          position: "fixed",
          left: pos.x + 14,
          top: pos.y + 14,
          zIndex: 9999,
          maxWidth: 320,
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          color: "#f1f5f9",
          fontSize: "0.8125rem",
          fontWeight: 500,
          lineHeight: 1.65,
          borderRadius: "0.75rem",
          padding: "0.75rem 1rem",
          boxShadow: "0 16px 40px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.06)",
          pointerEvents: "none",
          wordBreak: "break-word",
        }}>
          <div style={{ fontWeight: 700, fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.35rem" }}>Description</div>
          {text}
        </div>
      )}
    </div>
  );
}

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [addressLookup, setAddressLookup] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PER_PAGE = 10;
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [deleteProductId, setDeleteProductId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tipVisible, setTipVisible] = useState(false);
  const addProductBtnRef = React.useRef(null);
  // Read the flag synchronously at creation time so StrictMode double-invocation doesn't matter
  const autoShowTip = React.useRef(localStorage.getItem("showAddProductTip") === "1");

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  // Auto-show tooltip if navigated from "Add Product?" modal
  useEffect(() => {
    if (!autoShowTip.current) return;
    localStorage.removeItem("showAddProductTip");
    autoShowTip.current = false;
    const t1 = setTimeout(() => setTipVisible(true), 400);
    const t2 = setTimeout(() => setTipVisible(false), 3900);
    // No cleanup — StrictMode re-invocation guard is handled by autoShowTip.current flag
  }, []);

  const buildAddressLookup = (addresses = []) =>
    addresses.reduce((acc, address) => {
      const candidateKeys = [
        address?.id,
        address?._id,
        address?.address_id,
        address?.addressId,
        address?.location_id,
        address?.locationId,
        address?.vendor_address_id,
        address?.vendorAddressId,
        address?.vendor_addresses_id,
        address?.vendorAddressesId,
      ].filter((value) => value !== null && value !== undefined && value !== "");

      candidateKeys.forEach((candidateKey) => {
        acc[String(candidateKey)] = address;
      });

      return acc;
    }, {});

  const getListFromPayload = (payload) => {
    const base = payload?.data ?? payload;
    if (Array.isArray(base)) return base;
    if (Array.isArray(base?.list)) return base.list;
    if (Array.isArray(base?.items)) return base.items;
    if (Array.isArray(base?.results)) return base.results;
    return [];
  };

  const normalizeAddressId = (value) => {
    if (!value) return null;
    if (typeof value === "object") {
      return (
        value?.id ||
        value?._id ||
        value?.address_id ||
        value?.addressId ||
        value?.location_id ||
        value?.locationId ||
        value?.vendor_address_id ||
        value?.vendorAddressId ||
        value?.vendor_addresses_id ||
        value?.vendorAddressesId ||
        null
      );
    }
    const normalized = String(value).trim();
    return normalized === "" ? null : normalized;
  };

  const getProductAddressId = (product) =>
    normalizeAddressId(
      product?.address_id ||
        product?.addressId ||
        product?.location_id ||
        product?.locationId ||
        product?.vendor_address_id ||
        product?.vendorAddressId ||
        product?.vendor_addresses_id ||
        product?.vendorAddressesId ||
        (typeof product?.address !== "object" ? product?.address : null) ||
        (typeof product?.location !== "object" ? product?.location : null) ||
        (typeof product?.vendor_address !== "object" ? product?.vendor_address : null) ||
        product?.address?.id ||
        product?.address?._id ||
        product?.location?.id ||
        product?.location?._id ||
        product?.vendor_address?.id ||
        product?.vendor_address?._id ||
        product?.vendor_address?.address_id ||
        product?.vendor_address?.addressId ||
        product?.vendorAddress?.id ||
        product?.vendorAddress?._id ||
        product?.vendor_address_id ||
        product?.vendorAddressId,
    );

  const getAddressLine1 = (address) =>
    address?.street_address ||
    address?.street ||
    address?.address_line_1 ||
    address?.line1 ||
    address?.address1 ||
    address?.address ||
    address?.full_address ||
    address?.fullAddress ||
    address?.location_name ||
    address?.name ||
    "";

  const getAddressLine2 = (address) =>
    [
      address?.city,
      address?.state,
      address?.postal_code || address?.zip,
      address?.country,
    ]
      .filter(Boolean)
      .join(", ");

  const getAddressFromFlatProduct = (product) => {
    const hasFlatAddress =
      product?.street ||
      product?.address_line_1 ||
      product?.address_line_2 ||
      product?.city ||
      product?.state ||
      product?.postal_code ||
      product?.zip ||
      product?.country;

    if (!hasFlatAddress) return null;

    return {
      street: product?.street || "",
      address_line_1: product?.address_line_1 || "",
      address_line_2: product?.address_line_2 || "",
      city: product?.city || "",
      state: product?.state || "",
      postal_code: product?.postal_code || product?.zip || "",
      country: product?.country || "",
    };
  };

  const getResolvedAddress = (product) => {
    if (product?.address && typeof product.address === "object") {
      return product.address;
    }

    if (product?.location && typeof product.location === "object") {
      return product.location;
    }

    if (product?.vendor_address && typeof product.vendor_address === "object") {
      return product.vendor_address;
    }

    if (Array.isArray(product?.addresses) && product.addresses.length > 0) {
      return product.addresses[0];
    }

    const fromFlatProduct = getAddressFromFlatProduct(product);
    if (fromFlatProduct) return fromFlatProduct;

    const addressId = getProductAddressId(product);
    if (addressId && addressLookup[String(addressId)]) {
      return addressLookup[String(addressId)];
    }

    return null;
  };

  const fetchProducts = async (pg = 1) => {
    try {
      setIsLoading(true);
      setError("");
      const [productsResponse, addressesResponse] = await Promise.all([
        axios.get("/list/supplier/product", { params: { page: pg, perPage: PER_PAGE } }),
        axios.get("/list/supplier/addresses").catch(() => ({ data: { data: [] } })),
      ]);

      const raw = productsResponse?.data;
      const base = raw?.data != null ? raw.data : raw;
      setProducts(getListFromPayload(raw));
      setTotalCount(Number(base?.totalRecord ?? base?.totalCount ?? base?.total_count ?? 0));
      setTotalPages(Number(base?.totalPage ?? base?.totalPages ?? base?.total_pages ?? 1) || 1);
      setAddressLookup(buildAddressLookup(getListFromPayload(addressesResponse?.data)));
    } catch (err) {
      // 404 = no products yet - this is OK for new suppliers
      if (err.response?.status === 404) {
        setProducts([]);
        setTotalCount(0);
        setTotalPages(1);
        setAddressLookup({});
        setError("");
      } else {
        setError("Failed to load products. Please try again.");
        console.error("Failed to fetch products:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleEditProduct = (productId) => {
    if (!productId) return;
    setEditingProductId(String(productId));
    setIsAddProductModalOpen(true);
  };

  const handleDeleteClick = (productId) => {
    const product = products.find(
      (p) => p.id === productId || p._id === productId,
    );
    setProductToDelete(product);
    setDeleteProductId(productId);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeleteProductId(null);
    setProductToDelete(null);
  };

  const closeAddProductModal = () => {
    setIsAddProductModalOpen(false);
    setEditingProductId(null);
    fetchProducts(page);
  };

  const handleAddProductSaved = () => {
    setIsAddProductModalOpen(false);
    setEditingProductId(null);
    fetchProducts(page);
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await axios.delete(`/delete/supplier/product/${deleteProductId}`);
      setIsDeleteModalOpen(false);
      setDeleteProductId(null);
      setProductToDelete(null);
      fetchProducts(page); // Refresh the list
    } catch (err) {
      setError("Failed to delete product. Please try again.");
      console.error("Failed to delete product:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const isPortableColdContainerCategory = (product) => {
    const category = String(product?.category || "").toUpperCase();
    const productType = String(product?.product_type || "").toUpperCase();
    return (
      category === "PORTABLE_COLD_CONTAINER" ||
      category.includes("PORTABLE_COLD_CONTAINER") ||
      productType === "PORTABLE_COLD_STORAGE" ||
      productType.includes("PORTABLE_COLD_STORAGE")
    );
  };

  const hasPricingData = (product) => {
    if (!product) return false;

    if (isPortableColdContainerCategory(product)) {
      return (
        product.price_1_week ||
        product.price_2_weeks ||
        product.price_1_month ||
        product.price_gt_1_month
      );
    }

    return (
      product.short_term_price ||
      product.long_term_price ||
      product.extended_price ||
      product.price_1_week ||
      product.price_2_weeks ||
      product.price_1_month ||
      product.price_gt_1_month ||
      product.price_lt_1_month ||
      product.price_1_to_6_month ||
      product.price_gt_6_month ||
      product.subscription_month_price ||
      product.subscription_year_price
    );
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: "2rem" }}>
        <div style={{ fontSize: "1.1rem", color: colors.gray[600] }}>
          Loading products...
        </div>
      </div>
    );
  }

  return (
    <div>
      <style>{`
        .product-modal::-webkit-scrollbar {
          width: 8px;
        }
        
        .product-modal::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .product-modal::-webkit-scrollbar-thumb {
          background: ${colors.polynesianBlue};
          border-radius: 4px;
        }
        
        .product-modal::-webkit-scrollbar-thumb:hover {
          background: ${colors.oxfordBlue};
        }
        
        .product-modal {
          scrollbar-width: thin;
          scrollbar-color: ${colors.polynesianBlue} transparent;
        }
      `}</style>
      {error && (
        <div
          style={{
            marginBottom: "1rem",
            padding: "1rem",
            borderRadius: "0.75rem",
            border: "1px solid #fcc",
            color: "#c00",
            background: "#fee",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Header Section */}
      <div
        style={{
          padding: "1.5rem 1.5rem 1rem",
          borderBottom: `1px solid ${colors.gray[100]}`,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <h2
              style={{
                margin: 0,
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "rgb(31, 41, 55)",
              }}
            >
              Products
            </h2>
            <div
              style={{
                width: "2rem",
                height: "2rem",
                borderRadius: "50%",
                backgroundColor: colors.polynesianBlue,
                color: colors.white,
                fontSize: "1rem",
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {totalCount || products.length}
            </div>
          </div>
          <div
            style={{ position: "relative", display: "inline-block" }}
            onMouseEnter={() => setTipVisible(true)}
            onMouseLeave={() => setTipVisible(false)}
          >
            <button
              ref={addProductBtnRef}
              onClick={() => {
                setEditingProductId(null);
                setIsAddProductModalOpen(true);
              }}
              style={{
                background: `linear-gradient(135deg, ${colors.polynesianBlue}, ${colors.iceCyan})`,
                color: colors.white,
                border: "none",
                borderRadius: "0.6rem",
                padding: "0.6rem 1rem",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: tipVisible ? "0 8px 20px rgba(17,71,134,0.35)" : "0 4px 12px rgba(17,71,134,0.2)",
                transform: tipVisible ? "translateY(-2px)" : "translateY(0)",
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
            >
              Add Products
            </button>

            {/* Tooltip */}
            <div
              style={{
                position: "absolute", bottom: "calc(100% + 10px)", right: 0,
                backgroundColor: colors.oxfordBlue, color: "white",
                fontSize: "12px", fontWeight: 500, lineHeight: 1.5,
                padding: "9px 14px", borderRadius: "8px",
                whiteSpace: "nowrap", pointerEvents: "none",
                opacity: tipVisible ? 1 : 0,
                transform: tipVisible ? "translateY(0) scale(1)" : "translateY(6px) scale(0.97)",
                transition: "opacity 0.22s ease, transform 0.22s ease",
                boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
                zIndex: 10,
              }}
            >
              ✦ You can add your product from here
              <div style={{
                position: "absolute", top: "100%", right: "18px",
                width: 0, height: 0,
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderTop: `6px solid ${colors.oxfordBlue}`,
              }} />
            </div>
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div
          style={{
            background: colors.white,
            padding: "3rem",
            borderRadius: "1rem",
            textAlign: "center",
            border: `2px dashed ${colors.gray[300]}`,
          }}
        >
          <Package
            size={48}
            color={colors.gray[400]}
            style={{ marginBottom: "1rem" }}
          />
          <div
            style={{
              fontSize: "1.1rem",
              fontWeight: 600,
              color: colors.gray[700],
              marginBottom: "0.5rem",
            }}
          >
            No Products Yet
          </div>
          <div
            style={{
              fontSize: "0.95rem",
              color: colors.gray[600],
              marginBottom: "1.5rem",
            }}
          >
            Create your first product to get started
          </div>
        </div>
      ) : (

          <div
            style={{
              padding: "0.5rem 1rem",
            }}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "separate",
                  borderSpacing: "0 12px",
                  margin: "0.5rem 0",
                }}
              >
                <thead>
                  <tr style={{ background: "transparent" }}>
                    <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "left",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.sunglow}`,
                      }}
                    >
                      Product Headline
                    </th>
                    <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "left",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.arcticTeal}`,
                      }}
                    >
                      Product Type
                    </th>
                    
                    <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "left",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.arcticTeal}`,
                      }}
                    >
                      Location
                    </th>
                     <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "center",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.arcticTeal}`,
                      }}
                    >
                      Availability
                    </th>
                    <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "left",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.arcticTeal}`,
                      }}
                    >
                      Description
                    </th>
                   
                    <th
                      style={{
                        padding: "1.5rem 1.2rem",
                        textAlign: "center",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        fontSize: "0.85rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        borderBottom: `2px solid ${colors.orange}`,
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) => {
                    const productAddress = getResolvedAddress(product);

                    return (
                    <tr
                      key={product.id || index}
                      style={{
                        background: colors.white,
                        borderRadius: "0.8rem",
                        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform: "translateY(0)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 12px 28px rgba(17, 71, 134, 0.12)";
                        e.currentTarget.style.transform = "translateY(-3px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 2px 12px rgba(0,0,0,0.06)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <td
                        style={{
                          padding: "1.3rem 1.2rem",
                          color: colors.gray[700],
                          fontSize: "0.9rem",
                          fontWeight: 600,
                          borderBottomLeftRadius: "0.8rem",
                          borderTopLeftRadius: "0.8rem",
                        }}
                      >
                        {product.product_headline || "—"}
                      </td>
                      <td
                        style={{
                          padding: "1.3rem 1.2rem",
                          color: colors.gray[700],
                          fontSize: "0.9rem",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            background:
                              "linear-gradient(135deg, rgb(76, 175, 80) 0%, rgb(102, 187, 106) 100%)",
                            color: "rgb(255, 255, 255)",
                            padding: "0.375rem 0.875rem",
                            borderRadius: "0.5rem",
                            fontWeight: 600,
                            fontSize: "0.875rem",
                            boxShadow: "rgba(76, 175, 80, 0.3) 0px 2px 8px",
                          }}
                        >
                          {formatDisplayText(product.product_type)}
                        </span>
                      </td>
                      
                      <td style={{ padding: "1.3rem 1.2rem", maxWidth: "220px" }}>
                        {productAddress ? (
                          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                            <div style={{
                              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                              background: "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              boxShadow: "0 2px 6px rgba(37,99,235,0.3)",
                              marginTop: 2,
                            }}>
                              <MapPin size={10} color="#fff" strokeWidth={2.5} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {getAddressLine1(productAddress) || "—"}
                              </div>
                              <div style={{ fontSize: "0.775rem", color: "#64748b", fontWeight: 500, marginTop: 1 }}>
                                {[productAddress?.city, productAddress?.state].filter(Boolean).join(", ")}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: "#cbd5e1", fontStyle: "italic", fontSize: "0.875rem" }}>No location</span>
                        )}
                      </td>
                      <td style={{ padding: "1.3rem 1.2rem", textAlign: "center" }}>
                        {(function () {
                          const type = String(product?.product_type || "").toUpperCase();
                          let val;
                          if (type === "COLD_WAREHOUSING" || type === "PALLET_SERVICES") {
                            val = product.pallet_capacity;
                          } else if (type === "PORTABLE_COLD_STORAGE" || type === "COLD_STORAGE_TRANSPORT") {
                            val = product.quantity;
                          }
                          if (val == null || val === "") {
                            return <span style={{ color: "#cbd5e1", fontSize: "1rem", fontWeight: 700 }}>—</span>;
                          }
                          return (
                            <span style={{
                              display: "inline-block",
                              background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #38bdf8 100%)",
                              color: "#fff",
                              fontWeight: 800,
                              fontSize: "0.78rem",
                              borderRadius: "2rem",
                              padding: "0.18rem 0.65rem",
                              letterSpacing: "0.03em",
                              boxShadow: "0 2px 8px rgba(37,99,235,0.35), inset 0 1px 0 rgba(255,255,255,0.18)",
                              border: "1.5px solid rgba(255,255,255,0.15)",
                              minWidth: 36,
                              textAlign: "center",
                            }}>{val}</span>
                          );
                        }())}
                      </td>
                      <td
                        style={{
                          padding: "1.3rem 1.2rem",
                          color: colors.gray[600],
                          fontSize: "0.875rem",
                          maxWidth: "130px",
                        }}
                      >
                        {product.description ? (
                          <span
                            title={product.description}
                            style={{
                              display: "block",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              cursor: "default",
                            }}
                          >
                            {product.description}
                          </span>
                        ) : (
                          <span style={{ color: colors.gray[400], fontStyle: "italic" }}>—</span>
                        )}
                      </td>
                      
                      
                      <td
                        style={{
                          padding: "1.3rem 1.2rem",
                          textAlign: "center",
                          borderBottomRightRadius: "0.8rem",
                          borderTopRightRadius: "0.8rem",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            gap: "0.7rem",
                          }}
                        >
                          <button
                            onClick={() => handleViewProduct(product)}
                            style={{
                              background: `linear-gradient(135deg, ${colors.polynesianBlue}, ${colors.iceCyan})`,
                              color: colors.white,
                              border: "none",
                              borderRadius: "0.6rem",
                              padding: "0.7rem 1.1rem",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.5rem",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              boxShadow: "0 4px 14px rgba(17, 71, 134, 0.15)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform =
                                "scale(1.08) translateY(-2px)";
                              e.currentTarget.style.boxShadow =
                                "0 8px 20px rgba(17, 71, 134, 0.25)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow =
                                "0 4px 14px rgba(17, 71, 134, 0.15)";
                            }}
                            title="View Product"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleEditProduct(product?.id)}
                            style={{
                              background: `linear-gradient(135deg, ${colors.sunglow}, ${colors.orange})`,
                              color: colors.oxfordBlue,
                              border: "none",
                              borderRadius: "0.6rem",
                              padding: "0.7rem 1.1rem",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.5rem",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              boxShadow: "0 4px 14px rgba(252, 202, 65, 0.15)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform =
                                "scale(1.08) translateY(-2px)";
                              e.currentTarget.style.boxShadow =
                                "0 8px 20px rgba(252, 202, 65, 0.25)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow =
                                "0 4px 14px rgba(252, 202, 65, 0.15)";
                            }}
                            title="Edit Product"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(product.id)}
                            style={{
                              background:
                                "linear-gradient(135deg, #ef4444, #dc2626)",
                              color: colors.white,
                              border: "none",
                              borderRadius: "0.6rem",
                              padding: "0.7rem 1.1rem",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.5rem",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              transition:
                                "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                              boxShadow: "0 4px 14px rgba(239, 68, 68, 0.15)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform =
                                "scale(1.08) translateY(-2px)";
                              e.currentTarget.style.boxShadow =
                                "0 8px 20px rgba(239, 68, 68, 0.25)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow =
                                "0 4px 14px rgba(239, 68, 68, 0.15)";
                            }}
                            title="Delete Product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0.5rem 0.25rem", borderTop: "1px solid #f1f5f9", marginTop: "0.25rem" }}>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500 }}>
                  Page {page} of {totalPages} &nbsp;·&nbsp; {totalCount} product{totalCount !== 1 ? "s" : ""}
                </span>
                <div style={{ display: "flex", gap: "0.375rem" }}>
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "0.5rem", border: "1px solid #e2e8f0", background: page <= 1 ? "#f8fafc" : "#fff", color: page <= 1 ? "#cbd5e1" : colors.polynesianBlue, cursor: page <= 1 ? "default" : "pointer", fontWeight: 700, fontSize: "1rem", transition: "all 0.15s" }}>
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1).reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                    acc.push(p);
                    return acc;
                  }, []).map((item, idx) =>
                    item === "..." ? (
                      <span key={`dots-${idx}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, fontSize: "0.8rem", color: "#94a3b8" }}>…</span>
                    ) : (
                      <button key={item} onClick={() => setPage(item)}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "0.5rem", border: item === page ? "none" : "1px solid #e2e8f0", background: item === page ? `linear-gradient(135deg,${colors.polynesianBlue},#1a65c0)` : "#fff", color: item === page ? "#fff" : colors.polynesianBlue, fontWeight: 700, fontSize: "0.8125rem", cursor: "pointer", transition: "all 0.15s", boxShadow: item === page ? "0 2px 8px rgba(17,71,134,0.25)" : "none" }}>
                        {item}
                      </button>
                    )
                  )}
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "0.5rem", border: "1px solid #e2e8f0", background: page >= totalPages ? "#f8fafc" : "#fff", color: page >= totalPages ? "#cbd5e1" : colors.polynesianBlue, cursor: page >= totalPages ? "default" : "pointer", fontWeight: 700, fontSize: "1rem", transition: "all 0.15s" }}>
                    ›
                  </button>
                </div>
              </div>
            )}
          </div>
      )}

      {/* View Product Modal */}
      {isViewModalOpen && selectedProduct && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setIsViewModalOpen(false)}
        >
          <div
            className="product-modal"
            style={{
              background: colors.white,
              borderRadius: "1.2rem",
              padding: "0",
              maxWidth: "1000px",
              width: "100%",
              maxHeight: "85vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px rgba(0, 0, 0, 0.3)",
              border: `1px solid ${colors.gray[100]}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                background: `linear-gradient(135deg, ${colors.polynesianBlue}, ${colors.iceCyan})`,
                padding: "1.5rem",
                borderRadius: "1.2rem 1.2rem 0 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 900,
                    color: colors.white,
                    margin: "0 0 0.3rem 0",
                  }}
                >
                  Product Details
                </h3>
              </div>
              <button
                onClick={() => setIsViewModalOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.2)",
                  border: "none",
                  cursor: "pointer",
                  color: colors.white,
                  borderRadius: "0.5rem",
                  padding: "0.4rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.2)";
                }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Content */}
            <div style={{ padding: "1.5rem" }}>
              {/* Product Image */}
              {(selectedProduct.product_image || selectedProduct.product_url) && (
                <div
                  style={{
                    marginBottom: "1rem",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={selectedProduct.product_image || selectedProduct.product_url}
                    alt="Product"
                    style={{
                      width: "150px",
                      height: "150px",
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}

              {/* Main Info Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "0.8rem",
                  marginBottom: "1.5rem",
                }}
              >
                {/* Product Headline */}
                <div
                  style={{
                    background: `${colors.sunglow}10`,
                    border: `1px solid ${colors.sunglow}30`,
                    padding: "1rem",
                    borderRadius: "0.8rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.orange,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Product Headline
                  </div>
                  <div
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      color: colors.oxfordBlue,
                    }}
                  >
                    {selectedProduct.product_headline || "—"}
                  </div>
                </div>

                {/* Product Type */}
                <div
                  style={{
                    background: `${colors.arcticTeal}10`,
                    border: `1px solid ${colors.arcticTeal}30`,
                    padding: "1rem",
                    borderRadius: "0.8rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.arcticTeal,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Product Type
                  </div>
                  <div
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      color: colors.oxfordBlue,
                    }}
                  >
                    {formatDisplayText(selectedProduct.product_type)}
                  </div>
                </div>
              </div>

              {/* Location Section */}
              {getResolvedAddress(selectedProduct) && (
                <div
                  style={{
                    background: `${colors.polynesianBlue}08`,
                    border: `1px solid ${colors.polynesianBlue}30`,
                    padding: "1rem",
                    borderRadius: "0.8rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.polynesianBlue,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.6rem",
                    }}
                  >
                    Location
                  </div>
                  <div
                    style={{
                      fontSize: "0.9rem",
                      color: colors.oxfordBlue,
                      fontWeight: 600,
                    }}
                  >
                    {(() => {
                      const resolvedAddress = getResolvedAddress(selectedProduct);
                      return [
                        resolvedAddress?.street,
                        resolvedAddress?.address_line_1,
                        resolvedAddress?.line1,
                        resolvedAddress?.address1,
                        resolvedAddress?.address,
                        resolvedAddress?.full_address,
                        resolvedAddress?.fullAddress,
                        resolvedAddress?.address_line_2,
                        resolvedAddress?.city,
                        resolvedAddress?.state,
                        resolvedAddress?.postal_code || resolvedAddress?.zip,
                        resolvedAddress?.country,
                        resolvedAddress?.location_name,
                        resolvedAddress?.name,
                      ]
                        .filter(Boolean)
                        .join(", ");
                    })()}
                  </div>
                </div>
              )}

              {/* Description */}
              {selectedProduct.description && (
                <ViewSection title="Description">
                  <div style={{ fontSize: "0.9rem", color: "#374151", lineHeight: "1.6" }}>{selectedProduct.description}</div>
                </ViewSection>
              )}

              {/* PORTABLE_COLD_STORAGE */}
              {selectedProduct.product_type === "PORTABLE_COLD_STORAGE" && (<>
                {(selectedProduct.size_preset || selectedProduct.quantity || selectedProduct.dimension_length || selectedProduct.dimension_width || selectedProduct.estimated_pallets) && (
                  <ViewSection title="Size & Dimensions">
                    <InfoGrid>
                      <InfoItem label="Size Preset" value={selectedProduct.size_preset} />
                      <InfoItem label="Quantity" value={selectedProduct.quantity} />
                      <InfoItem label="Dimension Unit" value={selectedProduct.dimension_type} />
                      <InfoItem label="Length" value={selectedProduct.dimension_length} />
                      <InfoItem label="Width" value={selectedProduct.dimension_width} />
                      <InfoItem label="Max Pallet Height" value={selectedProduct.height_unit} />
                      <InfoItem label="MAX Recommended Pallets" value={selectedProduct.estimated_pallets} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.power_type || selectedProduct.temperature_zone || selectedProduct.floor_type || selectedProduct.required_electrician) && (
                  <ViewSection title="Container Specs">
                    <InfoGrid>
                      <InfoItem label="Power Type" value={selectedProduct.power_type} />
                      <InfoItem label="Temperature Zone" value={selectedProduct.temperature_zone} />
                      <InfoItem label="Floor Type" value={selectedProduct.floor_type} />
                      <InfoItem label="Requires Electrician" value={selectedProduct.required_electrician} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {((Array.isArray(selectedProduct.mobility) && selectedProduct.mobility.length > 0) || (Array.isArray(selectedProduct.door_option) && selectedProduct.door_option.length > 0) || (Array.isArray(selectedProduct.door_access) && selectedProduct.door_access.length > 0) || (Array.isArray(selectedProduct.power_options) && selectedProduct.power_options.length > 0) || (Array.isArray(selectedProduct.monitoring_tracking) && selectedProduct.monitoring_tracking.length > 0)) && (
                  <ViewSection title="Options">
                    <TagList label="Mobility" items={selectedProduct.mobility} />
                    <TagList label="Door Options" items={selectedProduct.door_option} />
                    <TagList label="Door Access" items={selectedProduct.door_access} />
                    <TagList label="Power Options" items={selectedProduct.power_options} />
                    <TagList label="Monitoring & Tracking" items={selectedProduct.monitoring_tracking} />
                  </ViewSection>
                )}
                {(selectedProduct.lead_time || selectedProduct.min_rental_period || selectedProduct.service_radius) && (
                  <ViewSection title="Rental Terms">
                    <InfoGrid>
                      <InfoItem label="Lead Time" value={selectedProduct.lead_time} />
                      <InfoItem label="Min Rental Period" value={selectedProduct.min_rental_period} />
                      <InfoItem label="Service Radius" value={selectedProduct.service_radius} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.price_1_week || selectedProduct.price_2_weeks || selectedProduct.price_1_month) && (
                  <ViewSection title="Pricing">
                    <InfoGrid>
                      <InfoItem
                        label="1 Week"
                        value={
                          selectedProduct.price_1_week?.NA === "Yes" ? "N/A"
                          : selectedProduct.price_1_week?.price ? `$${selectedProduct.price_1_week.price} /week`
                          : selectedProduct.price_1_week ? `$${selectedProduct.price_1_week}`
                          : null
                        }
                      />
                      <InfoItem
                        label="2 Weeks"
                        value={
                          selectedProduct.price_2_weeks?.NA === "Yes" ? "N/A"
                          : selectedProduct.price_2_weeks?.price ? `$${selectedProduct.price_2_weeks.price} /2 weeks`
                          : selectedProduct.price_2_weeks ? `$${selectedProduct.price_2_weeks}`
                          : null
                        }
                      />
                      <InfoItem
                        label="1 Month"
                        value={
                          selectedProduct.price_1_month?.NA === "Yes" ? "N/A"
                          : selectedProduct.price_1_month?.price ? `$${selectedProduct.price_1_month.price} /month`
                          : selectedProduct.price_1_month ? `$${selectedProduct.price_1_month}`
                          : null
                        }
                      />
                    </InfoGrid>
                  </ViewSection>
                )}
                {Array.isArray(selectedProduct.distance_surcharge) && selectedProduct.distance_surcharge.length > 0 && (
                  <ViewSection title="Distance Surcharge">
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                      <thead><tr style={{ background: "#f3f4f6" }}>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>From</th>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>To</th>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>Surcharge</th>
                      </tr></thead>
                      <tbody>
                        {selectedProduct.distance_surcharge.map((t, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #e5e7eb" }}>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{t.surcharge_from ?? t.from}</td>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{t.surcharge_to ?? t.to}</td>
                            <td style={{ padding: "0.5rem 0.8rem" }}>${t.surcharge_price ?? t.surcharge}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ViewSection>
                )}
                {(selectedProduct.min_lead_time || selectedProduct.surge_premium || selectedProduct.surge) && (
                  <ViewSection title="Emergency Container">
                    <InfoGrid>
                      <InfoItem label="Min Lead Time" value={selectedProduct.min_lead_time} />
                      <InfoItem label="Surge Premium" value={selectedProduct.surge_premium || selectedProduct.surge} />
                    </InfoGrid>
                  </ViewSection>
                )}
              </>)} 

              {/* COLD_STORAGE_TRANSPORT */}
              {selectedProduct.product_type === "COLD_STORAGE_TRANSPORT" && (<>
                {(selectedProduct.size_preset || selectedProduct.quantity || selectedProduct.dimension_length || selectedProduct.estimated_pallets) && (
                  <ViewSection title="Size & Dimensions">
                    <InfoGrid>
                      <InfoItem label="Size Preset" value={selectedProduct.size_preset} />
                      <InfoItem label="Quantity" value={selectedProduct.quantity} />
                      <InfoItem label="Dimension Unit" value={selectedProduct.dimension_type} />
                      <InfoItem label="Length" value={selectedProduct.dimension_length} />
                      <InfoItem label="Width" value={selectedProduct.dimension_width} />
                      <InfoItem label="MAX Recommended Pallets" value={selectedProduct.estimated_pallets} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.temperature_zone || selectedProduct.axels || selectedProduct.refrigeration_unit || selectedProduct.fuel_type || selectedProduct.lift_gate) && (
                  <ViewSection title="Truck Specs">
                    <InfoGrid>
                      <InfoItem label="Temperature Zone" value={selectedProduct.temperature_zone} />
                      <InfoItem label="Axels" value={selectedProduct.axels} />
                      <InfoItem label="Refrigeration Unit" value={selectedProduct.refrigeration_unit} />
                      <InfoItem label="Fuel Type" value={selectedProduct.fuel_type} />
                      <InfoItem label="Lift Gate" value={selectedProduct.lift_gate} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {Array.isArray(selectedProduct.telematics_tracking) && selectedProduct.telematics_tracking.length > 0 && (
                  <ViewSection title="Telematics & Tracking">
                    <TagList label="" items={selectedProduct.telematics_tracking} />
                  </ViewSection>
                )}
                {(selectedProduct.intake_lead_time || selectedProduct.min_rental_period || selectedProduct.service_radius) && (
                  <ViewSection title="Rental Terms">
                    <InfoGrid>
                      <InfoItem label="Intake Lead Time" value={selectedProduct.intake_lead_time} />
                      <InfoItem label="Min Rental Period" value={selectedProduct.min_rental_period} />
                      <InfoItem label="Service Radius" value={selectedProduct.service_radius} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.price_lt_1_month || selectedProduct.price_1_to_6_month || selectedProduct.price_gt_6_month) && (
                  <ViewSection title="Pricing">
                    <InfoGrid>
                      <InfoItem label="&lt; 1 Month" value={selectedProduct.price_lt_1_month ? `$${selectedProduct.price_lt_1_month}` : null} />
                      <InfoItem label="1–6 Months" value={selectedProduct.price_1_to_6_month ? `$${selectedProduct.price_1_to_6_month}` : null} />
                      <InfoItem label="&gt; 6 Months" value={selectedProduct.price_gt_6_month ? `$${selectedProduct.price_gt_6_month}` : null} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {Array.isArray(selectedProduct.distance_surcharge) && selectedProduct.distance_surcharge.length > 0 && (
                  <ViewSection title="Distance Surcharge">
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                      <thead><tr style={{ background: "#f3f4f6" }}>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>From</th>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>To</th>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>Surcharge</th>
                      </tr></thead>
                      <tbody>
                        {selectedProduct.distance_surcharge.map((t, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #e5e7eb" }}>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{t.surcharge_from ?? t.from}</td>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{t.surcharge_to ?? t.to}</td>
                            <td style={{ padding: "0.5rem 0.8rem" }}>${t.surcharge_price ?? t.surcharge}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ViewSection>
                )}
                {(selectedProduct.sprinter_van || selectedProduct.min_lead_time || selectedProduct.surge_premium) && (
                  <ViewSection title="Emergency Dispatch">
                    <InfoGrid>
                      <InfoItem label="Sprinter Van" value={selectedProduct.sprinter_van} />
                      <InfoItem label="Min Lead Time" value={selectedProduct.min_lead_time} />
                      <InfoItem label="Surge Premium" value={selectedProduct.surge_premium} />
                    </InfoGrid>
                  </ViewSection>
                )}
              </>)}

              {/* PALLET_SERVICES */}
              {selectedProduct.product_type === "PALLET_SERVICES" && (<>
                {(selectedProduct.temperature_type || selectedProduct.temperature_from || selectedProduct.temperature_to) && (
                  <ViewSection title="Temperature">
                    <InfoGrid>
                      <InfoItem label="Temperature Type" value={selectedProduct.temperature_type} />
                      <InfoItem label="Temp From" value={selectedProduct.temperature_from} />
                      <InfoItem label="Temp To" value={selectedProduct.temperature_to} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.pallet_capacity || selectedProduct.pallet_serviced || selectedProduct.min_pallet_order || selectedProduct.max_pallet_order || selectedProduct.max_pallet_height) && (
                  <ViewSection title="Capacity">
                    <InfoGrid>
                      <InfoItem label="Pallet Capacity" value={selectedProduct.pallet_capacity} />
                      <InfoItem label="Pallet Serviced" value={selectedProduct.pallet_serviced} />
                      <InfoItem label="Min Pallet Order" value={selectedProduct.min_pallet_order} />
                      <InfoItem label="Max Pallet Order" value={selectedProduct.max_pallet_order} />
                      <InfoItem label="Max Pallet Height" value={selectedProduct.max_pallet_height} />
                      <InfoItem label="Emergency Storage (<24hr)" value={selectedProduct.emergency_storage} />
                      {selectedProduct.emergency_storage === "Yes" && selectedProduct.surge_premium && (
                        <InfoItem label="Surge Premium %" value={`${selectedProduct.surge_premium}%`} />
                      )}
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.intake_lead_time || selectedProduct.max_storage_time || selectedProduct.maximum_duration) && (
                  <ViewSection title="Operations">
                    <InfoGrid>
                      <InfoItem label="Intake Lead Time" value={selectedProduct.intake_lead_time} />
                      <InfoItem label="Max Storage Time" value={selectedProduct.max_storage_time} />
                      <InfoItem label="Maximum Duration" value={selectedProduct.maximum_duration} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {Array.isArray(selectedProduct.serviced_offer) && selectedProduct.serviced_offer.length > 0 && (
                  <ViewSection title="Serviced Offers">
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                      <thead><tr style={{ background: "#f3f4f6" }}>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>Service</th>
                        <th style={{ padding: "0.5rem 0.8rem", textAlign: "left", fontWeight: 700 }}>Price</th>
                      </tr></thead>
                      <tbody>
                        {selectedProduct.serviced_offer.map((s, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #e5e7eb" }}>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{s.service}</td>
                            <td style={{ padding: "0.5rem 0.8rem" }}>{s.price ? `$${s.price}` : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ViewSection>
                )}
              </>)}

              {/* COLD_WAREHOUSING */}
              {selectedProduct.product_type === "COLD_WAREHOUSING" && (<>
                {(selectedProduct.temperature_type || selectedProduct.temperature_from || selectedProduct.temperature_to) && (
                  <ViewSection title="Temperature">
                    <InfoGrid>
                      <InfoItem label="Temperature Type" value={selectedProduct.temperature_type} />
                      <InfoItem label="Temp From" value={selectedProduct.temperature_from} />
                      <InfoItem label="Temp To" value={selectedProduct.temperature_to} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.pallet_capacity || selectedProduct.min_pallet_order || selectedProduct.max_pallet_height || selectedProduct.pallet_service_when_full || selectedProduct.emergency_storage) && (
                  <ViewSection title="Capacity">
                    <InfoGrid>
                      <InfoItem label="Pallet Capacity" value={selectedProduct.pallet_capacity} />
                      <InfoItem label="Min Pallet Order" value={selectedProduct.min_pallet_order} />
                      <InfoItem label="Max Pallet Height" value={selectedProduct.max_pallet_height} />
                      <InfoItem label="Pallet Service When Full" value={selectedProduct.pallet_service_when_full} />
                      <InfoItem label="Emergency Storage (<24hr)" value={selectedProduct.emergency_storage} />
                      {selectedProduct.emergency_storage === "Yes" && selectedProduct.surge_premium && (
                        <InfoItem label="Surge Premium %" value={`${selectedProduct.surge_premium}%`} />
                      )}
                    </InfoGrid>
                  </ViewSection>
                )}
                {selectedProduct.intake_lead_time && (
                  <ViewSection title="Operations">
                    <InfoGrid>
                      <InfoItem label="Intake Lead Time" value={selectedProduct.intake_lead_time} />
                    </InfoGrid>
                  </ViewSection>
                )}
                {(selectedProduct.short_term_price || selectedProduct.long_term_price || selectedProduct.extended_price) && (
                  <ViewSection title="Pricing">
                    <InfoGrid>
                      <InfoItem
                        label="Short-Term (<3 mo)"
                        value={
                          selectedProduct.short_term_price?.NA === "Yes" ? "N/A"
                          : selectedProduct.short_term_price?.price ? `$${selectedProduct.short_term_price.price} /pallet/month`
                          : null
                        }
                      />
                      <InfoItem
                        label="Long-Term (3–12 mo)"
                        value={
                          selectedProduct.long_term_price?.NA === "Yes" ? "N/A"
                          : selectedProduct.long_term_price?.price ? `$${selectedProduct.long_term_price.price} /pallet/month`
                          : null
                        }
                      />
                      <InfoItem
                        label="Extended (>12 mo)"
                        value={
                          selectedProduct.extended_price?.NA === "Yes" ? "N/A"
                          : selectedProduct.extended_price?.price ? `$${selectedProduct.extended_price.price} /pallet/month`
                          : null
                        }
                      />
                    </InfoGrid>
                  </ViewSection>
                )}
              </>)}

              {/* Accepted Products */}
              {Array.isArray(selectedProduct.accepted_products) && selectedProduct.accepted_products.length > 0 && (
                <ViewSection title="Accepted Products">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {selectedProduct.accepted_products.map((p, i) => (
                      <div key={i} style={{ background: `${colors.arcticTeal}15`, border: `1px solid ${colors.arcticTeal}40`, padding: "0.4rem 0.8rem", borderRadius: "0.5rem", fontSize: "0.85rem", fontWeight: 600, color: colors.oxfordBlue, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        {p.name}{p.star === "Yes" && <span style={{ color: colors.sunglow, marginLeft: "0.2rem" }}>★</span>}
                      </div>
                    ))}
                  </div>
                </ViewSection>
              )}

              {/* Unaccepted Products */}
              {Array.isArray(selectedProduct.unAccepted_products) && selectedProduct.unAccepted_products.length > 0 && (
                <ViewSection title="Unaccepted Products">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {selectedProduct.unAccepted_products.map((p, i) => (
                      <div key={i} style={{ background: "#fee2e2", border: "1px solid #fca5a5", padding: "0.4rem 0.8rem", borderRadius: "0.5rem", fontSize: "0.85rem", fontWeight: 600, color: "#991b1b" }}>
                        {p.name}
                      </div>
                    ))}
                  </div>
                </ViewSection>
              )}

              {/* Custom Products — all types */}
              {Array.isArray(selectedProduct.custom_products) && selectedProduct.custom_products.length > 0 && (
                <ViewSection title="Custom Products">
                  <TagList label="" items={selectedProduct.custom_products} />
                </ViewSection>
              )}

              {/* Contract Agreement */}
              {selectedProduct.contract_agreement && (
                <div style={{ marginTop: "0.5rem", marginBottom: "0.5rem", padding: "0.75rem 1rem", background: `${colors.polynesianBlue}08`, border: `1px solid ${colors.polynesianBlue}20`, borderRadius: "0.6rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: colors.polynesianBlue, textTransform: "uppercase" }}>Contract:</span>
                  <a
                    href={selectedProduct.contract_agreement.startsWith("http") ? selectedProduct.contract_agreement : (axios.defaults.baseURL || "").replace(/\/api\/?$/, "").replace(/\/$/, "") + selectedProduct.contract_agreement}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "0.85rem", color: colors.polynesianBlue, fontWeight: 600 }}
                  >
                    {selectedProduct.contract_agreement.split("/").pop()}
                  </a>
                </div>
              )}

              {/* Legacy Measurements Section (COLD_WAREHOUSING) */}
              {(selectedProduct.measurement_pallet > 0 ||
                selectedProduct.measurement_square_feet > 0 ||
                selectedProduct.measurement_cubic_feet > 0) && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.oxfordBlue,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.8rem",
                      paddingBottom: "0.6rem",
                      borderBottom: `2px solid ${colors.gray[200]}`,
                    }}
                  >
                    Measurements
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "0.8rem",
                    }}
                  >
                    {selectedProduct.measurement_pallet > 0 && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          textAlign: "center",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Pallets
                        </div>
                        <div
                          style={{
                            fontSize: "1.3rem",
                            fontWeight: 900,
                            color: colors.polynesianBlue,
                          }}
                        >
                          {selectedProduct.measurement_pallet}
                        </div>
                      </div>
                    )}
                    {selectedProduct.measurement_square_feet > 0 && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          textAlign: "center",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Sq. Feet
                        </div>
                        <div
                          style={{
                            fontSize: "1.3rem",
                            fontWeight: 900,
                            color: colors.polynesianBlue,
                          }}
                        >
                          {selectedProduct.measurement_square_feet}
                        </div>
                      </div>
                    )}
                    {selectedProduct.measurement_cubic_feet > 0 && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          textAlign: "center",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Cubic Ft.
                        </div>
                        <div
                          style={{
                            fontSize: "1.3rem",
                            fontWeight: 900,
                            color: colors.polynesianBlue,
                          }}
                        >
                          {selectedProduct.measurement_cubic_feet}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Availability */}
              {selectedProduct.max_availability && (
                <div
                  style={{
                    background: `${colors.arcticTeal}10`,
                    border: `1px solid ${colors.arcticTeal}30`,
                    padding: "1rem",
                    borderRadius: "0.8rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.arcticTeal,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Max Availability
                  </div>
                  <div
                    style={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      color: colors.oxfordBlue,
                    }}
                  >
                    {selectedProduct.max_availability} units
                  </div>
                </div>
              )}

              {/* Vendor Questions */}
              {selectedProduct.vendor_questions &&
                selectedProduct.vendor_questions.length > 0 && (
                  <div style={{ marginBottom: "1.5rem" }}>
                    <div
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 900,
                        color: colors.oxfordBlue,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: "0.8rem",
                        paddingBottom: "0.6rem",
                        borderBottom: `2px solid ${colors.gray[200]}`,
                      }}
                    >
                      Vendor Questions
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                      {selectedProduct.vendor_questions.map((question, idx) => (
                        <li
                          key={idx}
                          style={{
                            fontSize: "0.85rem",
                            color: colors.gray[700],
                            marginBottom: "0.5rem",
                            lineHeight: "1.4",
                          }}
                        >
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Pricing Info (legacy - non-typed products only) */}
              {selectedProduct.product_type !== "COLD_WAREHOUSING" && selectedProduct.product_type !== "PORTABLE_COLD_STORAGE" && selectedProduct.product_type !== "COLD_STORAGE_TRANSPORT" && selectedProduct.product_type !== "PALLET_SERVICES" && hasPricingData(selectedProduct) ? (
                <div>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 900,
                      color: colors.oxfordBlue,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "0.8rem",
                      paddingBottom: "0.6rem",
                      borderBottom: `2px solid ${colors.gray[200]}`,
                    }}
                  >
                    Pricing
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: "0.8rem",
                    }}
                  >
                    {selectedProduct.short_term_price &&
                      !isPortableColdContainerCategory(selectedProduct) && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Short-Term
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.short_term_price}
                        </div>
                      </div>
                    )}
                    {selectedProduct.long_term_price &&
                      !isPortableColdContainerCategory(selectedProduct) && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Long-Term
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.long_term_price}
                        </div>
                      </div>
                    )}
                    {selectedProduct.extended_price &&
                      !isPortableColdContainerCategory(selectedProduct) && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Extended
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.extended_price}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_1_week && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          1 Week
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.price_1_week}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_2_weeks && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          2 Weeks
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.price_2_weeks}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_1_month && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          1 Month
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.price_1_month}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_gt_1_month && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          {'>'}1 Month
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.price_gt_1_month}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_lt_1_month && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: colors.gray[600], marginBottom: "0.3rem" }}>
                          Short-Term (&lt;1 mo)
                        </div>
                        <div style={{ fontSize: "1.2rem", fontWeight: 900, color: colors.sunglow }}>
                          ${selectedProduct.price_lt_1_month}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_1_to_6_month && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: colors.gray[600], marginBottom: "0.3rem" }}>
                          Medium (1–6 mo)
                        </div>
                        <div style={{ fontSize: "1.2rem", fontWeight: 900, color: colors.sunglow }}>
                          ${selectedProduct.price_1_to_6_month}
                        </div>
                      </div>
                    )}
                    {selectedProduct.price_gt_6_month && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: colors.gray[600], marginBottom: "0.3rem" }}>
                          Long-Term (&gt;6 mo)
                        </div>
                        <div style={{ fontSize: "1.2rem", fontWeight: 900, color: colors.sunglow }}>
                          ${selectedProduct.price_gt_6_month}
                        </div>
                      </div>
                    )}
                    {selectedProduct.subscription_month_price &&
                      !isPortableColdContainerCategory(selectedProduct) && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Monthly
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.subscription_month_price}
                        </div>
                      </div>
                    )}
                    {selectedProduct.subscription_year_price &&
                      !isPortableColdContainerCategory(selectedProduct) && (
                      <div
                        style={{
                          background: colors.gray[50],
                          padding: "0.8rem",
                          borderRadius: "0.8rem",
                          border: `1px solid ${colors.gray[200]}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: colors.gray[600],
                            marginBottom: "0.3rem",
                          }}
                        >
                          Yearly
                        </div>
                        <div
                          style={{
                            fontSize: "1.2rem",
                            fontWeight: 900,
                            color: colors.sunglow,
                          }}
                        >
                          ${selectedProduct.subscription_year_price}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {isAddProductModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1200,
            backdropFilter: "blur(4px)",
            padding: "0.35rem",
          }}
          onClick={closeAddProductModal}
        >
          <div
            style={{
              background: colors.white,
              borderRadius: "1rem",
              width: "min(1280px, 97vw)",
              maxHeight: "98vh",
              overflowY: "auto",
              boxShadow: "0 25px 80px rgba(0, 0, 0, 0.35)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeAddProductModal}
              style={{
                position: "sticky",
                top: 6,
                marginLeft: "auto",
                marginRight: 8,
                marginTop: 8,
                zIndex: 5,
                background: "rgba(15, 23, 42, 0.08)",
                border: "none",
                cursor: "pointer",
                color: colors.oxfordBlue,
                borderRadius: "0.5rem",
                padding: "0.45rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Close Add Product modal"
            >
              <X size={18} />
            </button>
            <div style={{ padding: "0 0.35rem 0.35rem" }}>
              <SupplierProduct
                onSaveSuccess={handleAddProductSaved}
                productId={editingProductId}
                isModalView
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "blur(4px)",
          }}
          onClick={closeDeleteModal}
        >
          <div
            style={{
              background: colors.white,
              borderRadius: "1.2rem",
              maxWidth: "1000px",
              width: "90%",
              boxShadow: "0 25px 80px rgba(0, 0, 0, 0.35)",
              overflow: "hidden",
              animation: "slideUp 0.3s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Danger Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
                padding: "2rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  alignItems: "flex-start",
                  flex: 1,
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: 800,
                      color: colors.white,
                      margin: "0 0 0.25rem 0",
                    }}
                  >
                    Delete Product
                  </h3>
                </div>
              </div>
              <button
                onClick={closeDeleteModal}
                style={{
                  background: "rgba(255, 255, 255, 0.2)",
                  border: "none",
                  cursor: "pointer",
                  color: colors.white,
                  borderRadius: "0.5rem",
                  padding: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div style={{ padding: "2rem" }}>
              <p
                style={{
                  margin: 0,
                  color: colors.gray[800],
                  fontSize: "1rem",
                  lineHeight: "1.6",
                }}
              >
                Deleting this product will permanently remove it from your
                catalog.
              </p>

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: colors.white,
                    color: colors.gray[700],
                    border: `2px solid ${colors.gray[200]}`,
                    borderRadius: "0.75rem",
                    cursor: isDeleting ? "not-allowed" : "pointer",
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    transition: "all 0.2s",
                    opacity: isDeleting ? 0.6 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isDeleting) {
                      e.currentTarget.style.background = colors.gray[50];
                      e.currentTarget.style.borderColor = colors.gray[300];
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDeleting) {
                      e.currentTarget.style.background = colors.white;
                      e.currentTarget.style.borderColor = colors.gray[200];
                    }
                  }}
                >
                  Keep It
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: isDeleting
                      ? "#999"
                      : "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
                    color: colors.white,
                    border: "none",
                    borderRadius: "0.75rem",
                    cursor: isDeleting ? "not-allowed" : "pointer",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    transition: "all 0.2s",
                    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isDeleting) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 20px rgba(239, 68, 68, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDeleting) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(239, 68, 68, 0.25)";
                    }
                  }}
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
