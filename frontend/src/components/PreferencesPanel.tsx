"use client";

import { Check, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useUserPreferences } from "@/context/UserPreferencesContext";

const TOPICS = [
  "Technology",
  "AI & Machine Learning",
  "Cybersecurity",
  "Startups",
  "Gadgets",
  "Business",
  "Science",
];

export default function PreferencesPanel() {
  const {
    preferredCategories,
    isPreferencesHydrated,
    togglePreferredCategory,
    resetPreferences,
  } = useUserPreferences();

  if (!isPreferencesHydrated) {
    return (
      <main className="preferences-page">
        <p className="preferences-loading">Loading your preferences...</p>
      </main>
    );
  }

  return (
    <main className="preferences-page">
      <header className="preferences-header">
        <div className="preferences-icon">
          <SlidersHorizontal size={21} />
        </div>

        <div>
          <span className="preferences-eyebrow">PERSONALIZATION</span>
          <h1>News preferences</h1>
          <p>
            Choose the topics you want NEXORA to prioritize in your
            intelligence feed.
          </p>
        </div>
      </header>

      <section className="preferences-card">
        <div className="preferences-card-heading">
          <div>
            <h2>Your preferred topics</h2>
            <p>Select one or more topics to personalize your feed.</p>
          </div>

          <span className="preferences-count">
            {preferredCategories.length} selected
          </span>
        </div>

        <div className="preferences-topics">
          {TOPICS.map((topic) => {
            const selected = preferredCategories.includes(topic);

            return (
              <button
                key={topic}
                type="button"
                className={`preferences-topic ${selected ? "selected" : ""}`}
                aria-pressed={selected}
                onClick={() => togglePreferredCategory(topic)}
              >
                {selected && <Check size={15} />}
                {topic}
              </button>
            );
          })}
        </div>

        <div className="preferences-status">
          {preferredCategories.length > 0 ? (
            <p>
              Your feed will prioritize{" "}
              <strong>{preferredCategories.join(", ")}</strong> when
              personalized ranking is active.
            </p>
          ) : (
            <p>
              No topics selected. NEXORA will use its standard feed ranking.
            </p>
          )}
        </div>

        <div className="preferences-actions">
          <span>Saved automatically in this browser</span>

          <button
            type="button"
            onClick={resetPreferences}
            disabled={preferredCategories.length === 0}
          >
            <RotateCcw size={14} />
            Reset topics
          </button>
        </div>
      </section>

      <section className="preferences-note">
        <h3>How personalization works</h3>
        <p>
          Your selected topics receive priority in personalized ranking.
          Existing relevance scores and publication dates are still used
          within each group. Latest and Oldest sorting remain chronological.
        </p>
        <p>
          Preferences are stored locally in this browser. They are not
          synchronized across devices or accounts.
        </p>
      </section>
    </main>
  );
}