
import { useEffect, useMemo, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import {
  Heart, X, Home, Compass, MessageCircle,
  MapPin, Sparkles, RotateCcw, SlidersHorizontal,
  Check, Flame
} from "lucide-react";

import {
  getFeed,
  submitSwipe,
  getMatches
} from "./services/api";

function App() {
  const [page, setPage] = useState("discover");
  const [profiles, setProfiles] = useState([]);
  const [matches, setMatches] = useState([]);
  const [matchProfile, setMatchProfile] = useState(null);

  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("All");
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(30);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load profiles and matches from the backend.
  const refreshData = async () => {
    try {
      setError("");

      const [feedData, matchesData] = await Promise.all([
        getFeed(),
        getMatches()
      ]);

      setProfiles(feedData.profiles || []);

      setMatches(
        (matchesData.matches || []).map(
          (match) => match.profile
        )
      );
    } catch (err) {
      console.error("API error:", err);

      setError(
        "Couldn't connect to the server. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Apply filters to profiles received from the backend.
  const availableProfiles = useMemo(() => {
    return profiles.filter((profile) =>
      (selectedCity === "All" || profile.city === selectedCity) &&
      profile.age >= minAge &&
      profile.age <= maxAge
    );
  }, [profiles, selectedCity, minAge, maxAge]);

  const currentProfile = availableProfiles[0];

  // Save swipe to the backend.
  const swipeProfile = async (profile, action) => {
    if (!profile) return false;

    try {
      setError("");

      const result = await submitSwipe(
        profile.id,
        action === "like" ? "LIKE" : "PASS"
      );

      // Remove the swiped profile from the current feed.
      setProfiles((previous) =>
        previous.filter((person) => person.id !== profile.id)
      );

      // Refresh matches from the database.
      const matchesData = await getMatches();

      setMatches(
        (matchesData.matches || []).map(
          (match) => match.profile
        )
      );

      // Show match popup only for mutual likes.
      if (result.matched) {
        setMatchProfile(profile);
      }

      return true;
    } catch (err) {
      console.error("Swipe failed:", err);

      setError(
        err.response?.data?.message ||
        "Couldn't save your swipe. Please try again."
      );

      return false;
    }
  };

  return (
    <div className="app-shell min-h-screen text-white">

      {/* Header */}
      <header className="topbar">
        <div className="brand">
          coy<span>.</span>
        </div>

        <div className="header-right">
          <span className="online-indicator">
            <span /> Discover
          </span>

          <button
            className="icon-button"
            onClick={refreshData}
            title="Refresh profiles"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="main-content">

        {error && (
          <div className="error-message" role="alert">
            {error}
            <button onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            <h2>Loading profiles...</h2>
          </div>
        ) : (
          <>
            {page === "discover" && (
              <Discover
                profile={currentProfile}
                total={availableProfiles.length}
                onSwipe={swipeProfile}
                showFilters={() => setShowFilters(true)}
              />
            )}

            {page === "home" && <HomePage />}

            {page === "matches" && (
              <MatchesPage matches={matches} />
            )}
          </>
        )}
      </main>

      {/* Bottom navigation */}
      <nav className="bottom-nav">
        <NavItem
          icon={<Home size={21} />}
          label="Home"
          active={page === "home"}
          onClick={() => setPage("home")}
        />

        <NavItem
          icon={<Compass size={21} />}
          label="Discover"
          active={page === "discover"}
          onClick={() => setPage("discover")}
        />

        <NavItem
          icon={<MessageCircle size={21} />}
          label="Matches"
          active={page === "matches"}
          count={matches.length}
          onClick={() => setPage("matches")}
        />
      </nav>

      {/* Filters */}
      {showFilters && (
        <FilterModal
          city={selectedCity}
          setCity={setSelectedCity}
          minAge={minAge}
          maxAge={maxAge}
          setMinAge={setMinAge}
          setMaxAge={setMaxAge}
          cities={[...new Set(profiles.map((p) => p.city))]}
          onClose={() => setShowFilters(false)}
        />
      )}

      {/* Match popup */}
      {matchProfile && (
        <MatchModal
          profile={matchProfile}
          onClose={() => setMatchProfile(null)}
          onMatches={() => {
            setMatchProfile(null);
            setPage("matches");
          }}
        />
      )}

    </div>
  );
}


// Navigation item
function NavItem({ icon, label, active, count, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`nav-item ${active ? "active" : ""}`}
    >
      <span className="nav-icon">
        {icon}
        {count > 0 && <i>{count}</i>}
      </span>

      <span>{label}</span>
    </button>
  );
}


// Home page
function HomePage() {
  return (
    <section className="home-placeholder">
      <div className="home-logo">
        coy<span>.</span>
      </div>

      <p>Your space. Your connections.</p>
    </section>
  );
}


// Discover page
function Discover({ profile, total, onSwipe, showFilters }) {
  const controls = useAnimation();
  const [swiping, setSwiping] = useState(false);

  const handleSwipe = async (action) => {
    if (!profile || swiping) return;

    setSwiping(true);

    try {
      // Animate the card first.
      await controls.start({
        x: action === "like" ? 650 : -650,
        rotate: action === "like" ? 25 : -25,
        opacity: 0,
        transition: {
          duration: 0.25,
          ease: "easeIn"
        }
      });

      // Save swipe to the backend.
      const saved = await onSwipe(profile, action);

      if (!saved) {
        controls.set({
          x: 0,
          rotate: 0,
          opacity: 1
        });
      }
    } catch (err) {
      console.error("Swipe error:", err);

      controls.set({
        x: 0,
        rotate: 0,
        opacity: 1
      });
    } finally {
      setSwiping(false);
    }
  };

  const handleDragEnd = (_, info) => {
    if (swiping) return;

    if (info.offset.x > 110 || info.velocity.x > 600) {
      handleSwipe("like");
    } else if (
      info.offset.x < -110 ||
      info.velocity.x < -600
    ) {
      handleSwipe("pass");
    }
  };

  return (
    <section className="discover-page">

      <div className="discover-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            YOUR NEXT CONNECTION
          </div>

          <h1>
            Discover<span>.</span>
          </h1>

          <p>Good things happen when you stay curious.</p>
        </div>

        <button
          className="filter-button"
          onClick={showFilters}
        >
          <SlidersHorizontal size={17} />
          <span>Filters</span>
        </button>
      </div>

      <div className="card-area">

        {profile ? (
          <>
            <div className="profile-counter">
              <Flame size={14} />
              {total} profiles to explore
            </div>

            <motion.div
              key={profile.id}
              className="profile-card"
              drag={swiping ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.85}
              onDragEnd={handleDragEnd}
              animate={controls}
              initial={{
                opacity: 0,
                y: 25,
                scale: 0.96
              }}
              whileInView={{
                opacity: 1,
                y: 0,
                scale: 1
              }}
              transition={{ duration: 0.3 }}
              style={{ touchAction: "pan-y" }}
            >
              <img
                className="profile-photo"
                src={profile.photo}
                alt={profile.name}
                draggable="false"
              />

              <div className="photo-gradient" />

              <div className="photo-top">
                <span className="verified-pill">
                  <Check size={12} />
                  Profile
                </span>

                <span className="photo-number">
                  {total} left
                </span>
              </div>

              <div className="photo-content">
                <div className="profile-location">
                  <MapPin size={14} />
                  {profile.city}
                </div>

                <h2>
                  {profile.name}, {profile.age}
                </h2>

                <p className="profile-college">
                  {profile.college}
                </p>

                <p className="profile-bio">
                  {profile.bio}
                </p>

                <div className="interest-list">
                  {(profile.interests || []).map((interest) => (
                    <span key={interest}>
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            <div className="swipe-hint">
              <span>← PASS</span>
              <span>DRAG TO EXPLORE</span>
              <span>LIKE →</span>
            </div>

            <div className="action-buttons">
              <button
                className="action-button pass-button"
                onClick={() => handleSwipe("pass")}
                aria-label="Pass profile"
                disabled={swiping}
              >
                <X size={27} />
              </button>

              <button
                className="action-button like-button"
                onClick={() => handleSwipe("like")}
                aria-label="Like profile"
                disabled={swiping}
              >
                <Heart size={27} fill="currentColor" />
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Heart size={36} />
            </div>

            <h2>You're all caught up!</h2>

            <p>
              No more profiles to discover with your current filters.
              Come back and explore again.
            </p>

            <button
              className="primary-button"
              onClick={showFilters}
            >
              Adjust filters
            </button>
          </div>
        )}

      </div>
    </section>
  );
}


// Matches page
function MatchesPage({ matches }) {
  return (
    <section className="matches-page">

      <div className="eyebrow">
        <Heart size={14} />
        MUTUAL CONNECTIONS
      </div>

      <h1>
        Your Matches<span>.</span>
      </h1>

      <p className="section-description">
        Connections that go both ways.
      </p>

      {matches.length === 0 ? (
        <div className="empty-state matches-empty">
          <div className="empty-icon">
            <MessageCircle size={34} />
          </div>

          <h2>No matches yet</h2>

          <p>
            Keep discovering. Your next mutual connection
            could be just one swipe away.
          </p>
        </div>
      ) : (
        <div className="matches-grid">
          {matches.map((person) => (
            <div className="match-card" key={person.id}>
              <img
                src={person.photo}
                alt={person.name}
              />

              <div>
                <h3>
                  {person.name}, {person.age}
                </h3>

                <p>
                  <MapPin size={13} />
                  {person.city}
                </p>

                <span className="mutual-label">
                  <Heart size={12} fill="currentColor" />
                  Mutual match
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </section>
  );
}


// Filter modal
function FilterModal({
  city,
  setCity,
  minAge,
  maxAge,
  setMinAge,
  setMaxAge,
  cities,
  onClose
}) {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
    >
      <motion.div
        className="filter-modal"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>Discover filters</h2>

          <button
            className="icon-button"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <label>City</label>

        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="All">All cities</option>

          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <label>Minimum age: {minAge}</label>

        <input
          type="range"
          min="18"
          max={maxAge}
          value={minAge}
          onChange={(e) => setMinAge(Number(e.target.value))}
        />

        <label>Maximum age: {maxAge}</label>

        <input
          type="range"
          min={minAge}
          max="30"
          value={maxAge}
          onChange={(e) => setMaxAge(Number(e.target.value))}
        />

        <button
          className="primary-button full-button"
          onClick={onClose}
        >
          Apply filters
        </button>
      </motion.div>
    </div>
  );
}


// Match popup
function MatchModal({ profile, onClose, onMatches }) {
  return (
    <div className="match-overlay">
      <motion.div
        className="match-content"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 180
        }}
      >
        <div className="match-sparkle">
          <Sparkles size={30} />
        </div>

        <p className="eyebrow">
          SOMETHING BEAUTIFUL STARTS HERE
        </p>

        <h1>
          It's a <span>match!</span>
        </h1>

        <p className="match-subtitle">
          You and {profile.name} liked each other.
        </p>

        <div className="match-photos">
          <div className="match-photo you-photo">
            <span>YOU</span>
          </div>

          <Heart size={31} fill="currentColor" />

          <div className="match-photo">
            <img
              src={profile.photo}
              alt={profile.name}
            />
          </div>
        </div>

        <h2>
          {profile.name} is a mutual connection!
        </h2>

        <button
          className="primary-button full-button"
          onClick={onMatches}
        >
          View your matches
        </button>

        <button
          className="text-button"
          onClick={onClose}
        >
          Keep discovering
        </button>
      </motion.div>
    </div>
  );
}

export default App;
