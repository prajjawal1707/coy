
import { useEffect, useMemo, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import {
  Heart, X, Home, Compass, MessageCircle,
  MapPin, Sparkles, RotateCcw, SlidersHorizontal,
  ArrowLeft, Check, Flame
} from "lucide-react";
import { profiles } from "./data/profiles";

const STORAGE_KEY = "coy-discover-demo";

function getSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? JSON.parse(saved)
      : { swiped: [], liked: [], matches: [] };
  } catch {
    return { swiped: [], liked: [], matches: [] };
  }
}

function App() {
  const [page, setPage] = useState("discover");
  const [saved, setSaved] = useState(getSavedState);
  const [matchProfile, setMatchProfile] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("All");
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(30);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  const availableProfiles = useMemo(() => {
    return profiles.filter((profile) =>
      !saved.swiped.includes(profile.id) &&
      (selectedCity === "All" || profile.city === selectedCity) &&
      profile.age >= minAge &&
      profile.age <= maxAge
    );
  }, [saved.swiped, selectedCity, minAge, maxAge]);

  const currentProfile = availableProfiles[0];

  const matches = profiles.filter((profile) =>
    saved.matches.includes(profile.id)
  );

  const swipeProfile = (profile, action) => {
    if (!profile || saved.swiped.includes(profile.id)) return;

    const isMatch =
      action === "like" &&
      profile.likedYou &&
      !saved.matches.includes(profile.id);

    setSaved((previous) => ({
      ...previous,
      swiped: [...previous.swiped, profile.id],
      liked:
        action === "like"
          ? [...previous.liked, profile.id]
          : previous.liked,
      matches: isMatch
        ? [...previous.matches, profile.id]
        : previous.matches,
    }));

    if (isMatch) {
      setMatchProfile(profile);
    }
  };

  const resetDemo = () => {
    if (!window.confirm("Reset all demo swipes and matches?")) return;
    setSaved({ swiped: [], liked: [], matches: [] });
    setMatchProfile(null);
    setPage("discover");
  };

  return (
    <div className="app-shell min-h-screen text-white">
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
            onClick={resetDemo}
            title="Reset demo"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <main className="main-content">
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
      </main>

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

      {showFilters && (
        <FilterModal
          city={selectedCity}
          setCity={setSelectedCity}
          minAge={minAge}
          maxAge={maxAge}
          setMinAge={setMinAge}
          setMaxAge={setMaxAge}
          onClose={() => setShowFilters(false)}
        />
      )}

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

function HomePage() {
  return (
    <section className="home-placeholder">
      <div className="home-logo">coy<span>.</span></div>
      <p>Your space. Your connections.</p>
    </section>
  );
}

function Discover({ profile, total, onSwipe, showFilters }) {
  const controls = useAnimation();

  const handleSwipe = async (action) => {
    if (!profile) return;

    await controls.start({
      x: action === "like" ? 650 : -650,
      rotate: action === "like" ? 25 : -25,
      opacity: 0,
      transition: { duration: 0.25, ease: "easeIn" },
    });

    onSwipe(profile, action);
    controls.set({ x: 0, rotate: 0, opacity: 1 });
  };

  const handleDragEnd = (_, info) => {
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
            <Sparkles size={14} /> YOUR NEXT CONNECTION
          </div>
          <h1>Discover<span>.</span></h1>
          <p>Good things happen when you stay curious.</p>
        </div>

        <button className="filter-button" onClick={showFilters}>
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
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.85}
              onDragEnd={handleDragEnd}
              animate={controls}
              initial={{ opacity: 0, y: 25, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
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
                  <Check size={12} /> Profile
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

                <p className="profile-bio">{profile.bio}</p>

                <div className="interest-list">
                  {profile.interests.map((interest) => (
                    <span key={interest}>{interest}</span>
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
              >
                <X size={27} />
              </button>

              <button
                className="action-button like-button"
                onClick={() => handleSwipe("like")}
                aria-label="Like profile"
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

function MatchesPage({ matches }) {
  return (
    <section className="matches-page">
      <div className="eyebrow">
        <Heart size={14} /> MUTUAL CONNECTIONS
      </div>

      <h1>Your Matches<span>.</span></h1>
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
              <img src={person.photo} alt={person.name} />
              <div>
                <h3>{person.name}, {person.age}</h3>
                <p><MapPin size={13} /> {person.city}</p>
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

function FilterModal({
  city, setCity, minAge, maxAge,
  setMinAge, setMaxAge, onClose
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="filter-modal"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>Discover filters</h2>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <label>City</label>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="All">All cities</option>
          {[...new Set(profiles.map((p) => p.city))].map((c) => (
            <option key={c} value={c}>{c}</option>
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

        <button className="primary-button full-button" onClick={onClose}>
          Apply filters
        </button>
      </motion.div>
    </div>
  );
}

function MatchModal({ profile, onClose, onMatches }) {
  return (
    <div className="match-overlay">
      <motion.div
        className="match-content"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 180 }}
      >
        <div className="match-sparkle">
          <Sparkles size={30} />
        </div>

        <p className="eyebrow">SOMETHING BEAUTIFUL STARTS HERE</p>
        <h1>It's a <span>match!</span></h1>
        <p className="match-subtitle">
          You and {profile.name} liked each other.
        </p>

        <div className="match-photos">
          <div className="match-photo you-photo">
            <span>YOU</span>
          </div>
          <Heart size={31} fill="currentColor" />
          <div className="match-photo">
            <img src={profile.photo} alt={profile.name} />
          </div>
        </div>

        <h2>{profile.name} is a mutual connection!</h2>

        <button className="primary-button full-button" onClick={onMatches}>
          View your matches
        </button>

        <button className="text-button" onClick={onClose}>
          Keep discovering
        </button>
      </motion.div>
    </div>
  );
}

export default App;
