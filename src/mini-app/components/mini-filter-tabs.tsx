import {
  useEffect,
  useRef,
  type PointerEvent,
} from "react";

import "../styles/mini-filter-tabs.css";

interface MiniFilterTabsProps<T extends string> {
  items: readonly {
    label: string;
    value: T;
  }[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
}

export function MiniFilterTabs<T extends string>({
  items,
  value,
  onChange,
  label = "Filtrlar",
}: MiniFilterTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);

  const drag = useRef({
    pressed: false,
    moved: false,
    startX: 0,
    scrollLeft: 0,
  });

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    function updateEdges() {
      if (!container) return;

      const { scrollLeft, scrollWidth, clientWidth } = container;

      container.dataset.left = String(scrollLeft > 2);
      container.dataset.right = String(
        scrollLeft + clientWidth < scrollWidth - 2,
      );
    }

    const observer = new ResizeObserver(updateEdges);

    observer.observe(container);

    container.addEventListener("scroll", updateEdges, {
      passive: true,
    });

    updateEdges();

    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", updateEdges);
    };
  }, [items]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const active = container.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );

    if (!active) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    container.scrollTo({
      left:
        active.offsetLeft -
        container.clientWidth / 2 +
        active.offsetWidth / 2,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }, [value]);

  function handlePointerDown(
    event: PointerEvent<HTMLDivElement>,
  ) {
    drag.current.moved = false;

    if (event.pointerType !== "mouse" || event.button !== 0) {
      return;
    }

    drag.current.pressed = true;
    drag.current.startX = event.clientX;
    drag.current.scrollLeft = event.currentTarget.scrollLeft;
  }

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (!drag.current.pressed) return;

    const distance = event.clientX - drag.current.startX;

    if (Math.abs(distance) < 5 && !drag.current.moved) return;

    const container = event.currentTarget;

    if (!drag.current.moved) {
      container.setPointerCapture(event.pointerId);
    }

    drag.current.moved = true;

    container.dataset.dragging = "true";
    container.scrollLeft = drag.current.scrollLeft - distance;
  }

  function handlePointerEnd(
    event: PointerEvent<HTMLDivElement>,
  ) {
    drag.current.pressed = false;
    event.currentTarget.dataset.dragging = "false";
  }

  return (
    <div
      ref={containerRef}
      className="mini-filter-tabs"
      role="group"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          handlePointerEnd(event);
        }
      }}
      onClickCapture={(event) => {
        if (drag.current.moved && event.detail !== 0) {
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }
      }}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === value}
          className="mini-filter-tab"
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
