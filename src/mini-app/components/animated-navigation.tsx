import { NavLink, useLocation } from "react-router-dom";

import {
  House,
  ClipboardList,
  UserRound,
} from "lucide-react";

import "../styles/animated-navigation.css";

const navigation = [
  {
    path: "/mini-app",
    label: "Asosiy",
    icon: House,
  },
  {
    path: "/mini-app/tasks",
    label: "Topshiriqlar",
    icon: ClipboardList,
  },
  {
    path: "/mini-app/profile",
    label: "Profil",
    icon: UserRound,
  },
];

export function AnimatedNavigation() {
  const { pathname } = useLocation();

  const activeIndex = Math.max(
    0,
    navigation.findIndex((item, index) =>
      index === 0
        ? pathname === item.path || pathname === `${item.path}/`
        : pathname === item.path ||
          pathname.startsWith(`${item.path}/`),
    ),
  );

  const position =
    ((activeIndex + 0.5) / navigation.length) * 100;

  const ActiveIcon = navigation[activeIndex].icon;

  return (
    <div className="mini-nav-container">
      <nav
        className="mini-nav"
        aria-label="Asosiy navigatsiya"
      >
        <div
          className="mini-nav-surface"
          aria-hidden="true"
        >
          <div
            className="mini-nav-curve"
            style={{ left: `${position}%` }}
          >
            <svg
              width="104"
              height="76"
              viewBox="0 0 104 76"
              fill="none"
              className="mini-nav-curve-svg"
            >
              <path
                d="
                  M-600 0 L0 0
                  C10 0 12 3 16 13
                  C22 30 33 40 52 40
                  C71 40 82 30 88 13
                  C92 3 94 0 104 0
                  L704 0 L704 76
                  L-600 76
                  Z
                "
                fill="currentColor"
              />
            </svg>
          </div>
        </div>

        <div
          className="mini-nav-indicator"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <div
            key={activeIndex}
            className="mini-nav-active-icon"
          >
            <ActiveIcon
              size={26}
              strokeWidth={2}
            />
          </div>
        </div>

        <div
          className="mini-nav-items"
          style={{
            gridTemplateColumns:
              `repeat(${navigation.length}, minmax(0, 1fr))`,
          }}
        >
          {navigation.map((item, index) => {
            const Icon = item.icon;
            const active = activeIndex === index;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={index === 0}
                aria-label={item.label}
                className={
                  active
                    ? "mini-nav-item is-active"
                    : "mini-nav-item"
                }
              >
                <Icon
                  size={24}
                  strokeWidth={1.8}
                  className="mini-nav-icon"
                />

                <span className="mini-nav-label">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
