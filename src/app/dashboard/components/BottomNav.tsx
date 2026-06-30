"use client";

import { BarChart2, Briefcase, Bot, MessageSquare, User } from "lucide-react";

const tabs = [
  { id: "chart", label: "Chart", icon: BarChart2 },
  { id: "deals", label: "Deals", icon: Briefcase },
  { id: "robot", label: "Robot", icon: Bot },
  { id: "support", label: "Support", icon: MessageSquare },
  { id: "account", label: "Account", icon: User },
];

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "#0d0a1a",
        borderTop: "1px solid #1f2937",
        display: "flex",
        zIndex: 50,
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              flex: 1,
              padding: "12px 4px 8px",
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              color: active ? "#a78bfa" : "#4b5563",
              transition: "color 0.2s",
            }}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
            <span
              style={{
                fontSize: 11,
                fontWeight: active ? 700 : 500,
              }}
            >
              {tab.label}
            </span>
            {active && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  width: 32,
                  height: 2,
                  background: "#5b21b6",
                  borderRadius: 1,
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
