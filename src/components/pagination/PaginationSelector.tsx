"use client";

import React from "react";
import "./PaginationSelector.css";

export type PaginationMode = "infinite" | "cursor" | "tabs";

interface PaginationSelectorProps {
  currentMode: PaginationMode;
  onModeChange: (mode: PaginationMode) => void;
}

/**
 * Pagination mode selector component
 * Allows users to switch between different pagination models
 */
export default function PaginationSelector({
  currentMode,
  onModeChange,
}: PaginationSelectorProps) {
  const paginationModes = [
    {
      id: "infinite" as PaginationMode,
      name: "Infinite Scroll",
      description: "Automatically loads more data as you scroll",
      icon: "∞",
      color: "#10b981",
    },
    {
      id: "cursor" as PaginationMode,
      name: "Cursor Pagination",
      description: "Navigate using cursor tokens for efficiency",
      icon: "⟶",
      color: "#6366f1",
    },
    {
      id: "tabs" as PaginationMode,
      name: "Tabs Pagination",
      description: "Traditional page numbers with direct navigation",
      icon: "⋯",
      color: "#f5576c",
    },
  ];

  return (
    <div className="pagination-selector">
      <div className="selector-header">
        <h3>Pagination Mode</h3>
        <p>Choose how you want to navigate through the data</p>
      </div>

      <div className="mode-options">
        {paginationModes.map((mode) => (
          <button
            key={mode.id}
            className={`mode-option ${
              currentMode === mode.id ? "active" : ""
            }`}
            onClick={() => onModeChange(mode.id)}
            style={{
              "--mode-color": mode.color,
            } as React.CSSProperties}
          >
            <div className="mode-icon" style={{ color: mode.color }}>
              {mode.icon}
            </div>
            <div className="mode-content">
              <div className="mode-name">{mode.name}</div>
              <div className="mode-description">{mode.description}</div>
            </div>
            <div className="mode-indicator">
              {currentMode === mode.id && (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6L9 17L4 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
