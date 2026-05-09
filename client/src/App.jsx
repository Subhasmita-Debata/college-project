import { useEffect, useMemo, useState } from "react";

export default function App() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [sortBy, setSortBy] = useState("ratingHigh");
  const [expandedId, setExpandedId] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);

  async function fetchColleges() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/colleges");

      if (!response.ok) {
        throw new Error("Failed to fetch colleges");
      }

      const data = await response.json();
      setColleges(data);
    } catch (err) {
      setError("Could not load colleges. Please check if your backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchColleges();
  }, []);

  const locations = useMemo(() => {
    return ["All", ...new Set(colleges.map((college) => college.location))];
  }, [colleges]);

  const filteredColleges = useMemo(() => {
    let result = colleges.filter((college) => {
      const matchesSearch = college.name
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesLocation =
        location === "All" || college.location === location;

      return matchesSearch && matchesLocation;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "ratingHigh") return Number(b.rating) - Number(a.rating);
      if (sortBy === "ratingLow") return Number(a.rating) - Number(b.rating);
      if (sortBy === "feesLow") return Number(a.fees) - Number(b.fees);
      if (sortBy === "feesHigh") return Number(b.fees) - Number(a.fees);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

    return result;
  }, [colleges, search, location, sortBy]);

  const averageRating =
    colleges.length > 0
      ? (
          colleges.reduce((sum, college) => sum + Number(college.rating || 0), 0) /
          colleges.length
        ).toFixed(1)
      : 0;

  function toggleFavorite(id) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
  }

  function resetFilters() {
    setSearch("");
    setLocation("All");
    setSortBy("ratingHigh");
  }

  return (
    <div style={styles.page}>
      <style>{css}</style>

      <div style={styles.hero}>
        <div>
          <p style={styles.badge}>Live Backend Data</p>
          <h1 style={styles.heading}>College Finder</h1>
          <p style={styles.subtitle}>
            Search, filter, sort, save favorites, and explore colleges from your backend.
          </p>
        </div>

        <button style={styles.refreshButton} onClick={fetchColleges}>
          Refresh Data
        </button>
      </div>

      <div style={styles.statsGrid}>
        <div className="stat-card" style={styles.statCard}>
          <span style={styles.statNumber}>{colleges.length}</span>
          <span style={styles.statLabel}>Total Colleges</span>
        </div>

        <div className="stat-card" style={styles.statCard}>
          <span style={styles.statNumber}>{locations.length - 1}</span>
          <span style={styles.statLabel}>Locations</span>
        </div>

        <div className="stat-card" style={styles.statCard}>
          <span style={styles.statNumber}>{averageRating}</span>
          <span style={styles.statLabel}>Average Rating</span>
        </div>

        <div className="stat-card" style={styles.statCard}>
          <span style={styles.statNumber}>{favorites.length}</span>
          <span style={styles.statLabel}>Favorites</span>
        </div>
      </div>

      <div style={styles.panel}>
        <div style={styles.controls}>
          <input
            style={styles.input}
            type="text"
            placeholder="Search by college name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            style={styles.select}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            style={styles.select}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="ratingHigh">Rating: High to Low</option>
            <option value="ratingLow">Rating: Low to High</option>
            <option value="feesLow">Fees: Low to High</option>
            <option value="feesHigh">Fees: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

          <button style={styles.resetButton} onClick={resetFilters}>
            Reset
          </button>
        </div>

        <div style={styles.resultBar}>
          Showing <strong>{filteredColleges.length}</strong> of{" "}
          <strong>{colleges.length}</strong> colleges
        </div>
      </div>

      {loading && (
        <div style={styles.loaderWrap}>
          <div className="loader"></div>
          <p style={styles.message}>Loading colleges...</p>
        </div>
      )}

      {error && <div style={styles.error}>{error}</div>}

      {!loading && !error && filteredColleges.length === 0 && (
        <div style={styles.empty}>
          <h2 style={styles.emptyTitle}>No colleges found</h2>
          <p style={styles.emptyText}>Try changing your search or filters.</p>
        </div>
      )}

      <div style={styles.grid}>
        {!loading &&
          !error &&
          filteredColleges.map((college, index) => {
            const isExpanded = expandedId === college.id;
            const isFavorite = favorites.includes(college.id);

            return (
              <div
                className="college-card"
                key={college.id}
                style={{
                  ...styles.card,
                  animationDelay: `${index * 0.06}s`,
                }}
              >
                <div style={styles.cardHeader}>
                  <div>
                    <p style={styles.locationTag}>{college.location}</p>
                    <h2 style={styles.cardTitle}>{college.name}</h2>
                  </div>

                  <button
                    className={isFavorite ? "fav-button active" : "fav-button"}
                    style={styles.favButton}
                    onClick={() => toggleFavorite(college.id)}
                    title="Save favorite"
                  >
                    {isFavorite ? "Saved" : "Save"}
                  </button>
                </div>

                <div style={styles.infoGrid}>
                  <div style={styles.infoBox}>
                    <span style={styles.infoLabel}>Fees</span>
                    <strong style={styles.infoValue}>₹{college.fees}</strong>
                  </div>

                  <div style={styles.infoBox}>
                    <span style={styles.infoLabel}>Rating</span>
                    <strong style={styles.infoValue}>{college.rating}/5</strong>
                  </div>
                </div>

                <div style={styles.ratingTrack}>
                  <div
                    style={{
                      ...styles.ratingFill,
                      width: `${Math.min(Number(college.rating || 0) * 20, 100)}%`,
                    }}
                  ></div>
                </div>

                {isExpanded && (
                  <div className="details" style={styles.details}>
                    <p style={styles.detailText}>
                      {college.name} is located in {college.location}. This card is
                      connected to your backend data, so any changes in your database
                      can appear here after refreshing.
                    </p>
                  </div>
                )}

                <div style={styles.actions}>
                  <button
                    style={styles.secondaryButton}
                    onClick={() => setExpandedId(isExpanded ? null : college.id)}
                  >
                    {isExpanded ? "Hide Details" : "View Details"}
                  </button>

                  <button
                    style={styles.primaryButton}
                    onClick={() => setSelectedCollege(college)}
                  >
                    Quick View
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {selectedCollege && (
        <div style={styles.modalOverlay} onClick={() => setSelectedCollege(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button
              style={styles.closeButton}
              onClick={() => setSelectedCollege(null)}
            >
              X
            </button>

            <p style={styles.locationTag}>{selectedCollege.location}</p>
            <h2 style={styles.modalTitle}>{selectedCollege.name}</h2>

            <div style={styles.modalInfo}>
              <p>
                <strong>Fees:</strong> ₹{selectedCollege.fees}
              </p>
              <p>
                <strong>Rating:</strong> {selectedCollege.rating}/5
              </p>
            </div>

            <button
              style={styles.primaryButtonFull}
              onClick={() => toggleFavorite(selectedCollege.id)}
            >
              {favorites.includes(selectedCollege.id)
                ? "Remove from Favorites"
                : "Add to Favorites"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 45%, #fef3c7 100%)",
    padding: "32px 18px",
    fontFamily: "Inter, Arial, sans-serif",
    color: "#111827",
  },
  hero: {
    maxWidth: "1150px",
    margin: "0 auto 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
  },
  badge: {
    display: "inline-block",
    background: "#111827",
    color: "#ffffff",
    padding: "7px 11px",
    borderRadius: "999px",
    fontSize: "13px",
    margin: "0 0 12px",
  },
  heading: {
    fontSize: "44px",
    margin: "0 0 8px",
  },
  subtitle: {
    maxWidth: "620px",
    color: "#4b5563",
    fontSize: "17px",
    margin: 0,
    lineHeight: 1.6,
  },
  refreshButton: {
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    padding: "13px 18px",
    borderRadius: "8px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 12px 28px rgba(37, 99, 235, 0.25)",
  },
  statsGrid: {
    maxWidth: "1150px",
    margin: "0 auto 22px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
  },
  statCard: {
    background: "rgba(255,255,255,0.78)",
    border: "1px solid rgba(255,255,255,0.8)",
    backdropFilter: "blur(12px)",
    borderRadius: "8px",
    padding: "18px",
    boxShadow: "0 10px 28px rgba(15, 23, 42, 0.08)",
  },
  statNumber: {
    display: "block",
    fontSize: "30px",
    fontWeight: "800",
  },
  statLabel: {
    color: "#64748b",
    fontSize: "14px",
  },
  panel: {
    maxWidth: "1150px",
    margin: "0 auto 24px",
    background: "rgba(255,255,255,0.82)",
    border: "1px solid rgba(255,255,255,0.9)",
    borderRadius: "8px",
    padding: "16px",
    boxShadow: "0 14px 32px rgba(15, 23, 42, 0.08)",
    backdropFilter: "blur(12px)",
  },
  controls: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr auto",
    gap: "12px",
  },
  input: {
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    outline: "none",
  },
  select: {
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    background: "#ffffff",
    outline: "none",
  },
  resetButton: {
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    padding: "13px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },
  resultBar: {
    marginTop: "14px",
    color: "#475569",
    fontSize: "14px",
  },
  grid: {
    maxWidth: "1150px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "18px",
  },
  card: {
    background: "rgba(255,255,255,0.9)",
    border: "1px solid rgba(255,255,255,0.95)",
    borderRadius: "8px",
    padding: "18px",
    boxShadow: "0 14px 34px rgba(15, 23, 42, 0.1)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    alignItems: "flex-start",
  },
  locationTag: {
    color: "#2563eb",
    fontWeight: "800",
    fontSize: "13px",
    margin: "0 0 8px",
    textTransform: "uppercase",
  },
  cardTitle: {
    margin: 0,
    fontSize: "22px",
    lineHeight: 1.25,
  },
  favButton: {
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    padding: "8px 10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
    color: "#334155",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "18px",
  },
  infoBox: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "12px",
  },
  infoLabel: {
    display: "block",
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "4px",
  },
  infoValue: {
    fontSize: "18px",
  },
  ratingTrack: {
    height: "8px",
    background: "#e2e8f0",
    borderRadius: "999px",
    overflow: "hidden",
    marginTop: "16px",
  },
  ratingFill: {
    height: "100%",
    background: "linear-gradient(90deg, #22c55e, #2563eb)",
    borderRadius: "999px",
    transition: "width 0.4s ease",
  },
  details: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "12px",
    marginTop: "14px",
  },
  detailText: {
    margin: 0,
    color: "#475569",
    lineHeight: 1.6,
    fontSize: "14px",
  },
  actions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "16px",
  },
  secondaryButton: {
    border: "1px solid #2563eb",
    background: "#ffffff",
    color: "#2563eb",
    padding: "11px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
  },
  primaryButton: {
    border: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "11px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
  },
  primaryButtonFull: {
    width: "100%",
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    padding: "13px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
    marginTop: "14px",
  },
  loaderWrap: {
    textAlign: "center",
    marginTop: "44px",
  },
  message: {
    color: "#475569",
    fontSize: "17px",
  },
  error: {
    maxWidth: "700px",
    margin: "30px auto",
    background: "#fee2e2",
    color: "#991b1b",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "16px",
    textAlign: "center",
    fontWeight: "700",
  },
  empty: {
    maxWidth: "600px",
    margin: "40px auto",
    textAlign: "center",
    background: "rgba(255,255,255,0.82)",
    borderRadius: "8px",
    padding: "28px",
  },
  emptyTitle: {
    margin: "0 0 8px",
  },
  emptyText: {
    margin: 0,
    color: "#64748b",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.58)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "18px",
    zIndex: 20,
  },
  modal: {
    width: "100%",
    maxWidth: "430px",
    background: "#ffffff",
    borderRadius: "8px",
    padding: "24px",
    position: "relative",
    boxShadow: "0 24px 70px rgba(0,0,0,0.3)",
  },
  closeButton: {
    position: "absolute",
    right: "14px",
    top: "14px",
    border: "none",
    background: "#f1f5f9",
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
  },
  modalTitle: {
    margin: "0 0 16px",
    fontSize: "28px",
  },
  modalInfo: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "14px",
  },
};

const css = `
  * {
    box-sizing: border-box;
  }

  button, input, select {
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
  }

  button:hover {
    transform: translateY(-2px);
  }

  input:focus, select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
  }

  .college-card {
    animation: cardIn 0.45s ease both;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }

  .college-card:hover {
    transform: translateY(-7px);
    box-shadow: 0 24px 50px rgba(15, 23, 42, 0.16) !important;
  }

  .stat-card {
    transition: transform 0.25s ease;
  }

  .stat-card:hover {
    transform: translateY(-4px);
  }

  .fav-button.active {
    background: #fef3c7 !important;
    border-color: #f59e0b !important;
    color: #92400e !important;
  }

  .details {
    animation: dropIn 0.25s ease both;
  }

  .loader {
    width: 44px;
    height: 44px;
    border: 4px solid #cbd5e1;
    border-top-color: #2563eb;
    border-radius: 50%;
    margin: 0 auto;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes cardIn {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes dropIn {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 820px) {
    div[style*="grid-template-columns: 2fr 1fr 1fr auto"] {
      grid-template-columns: 1fr !important;
    }
  }

  @media (max-width: 520px) {
    h1 {
      font-size: 34px !important;
    }

    div[style*="grid-template-columns: 1fr 1fr"] {
      grid-template-columns: 1fr !important;
    }
  }
`;
