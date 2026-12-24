import { useEffect, useRef, useState } from "react";

/** A ref, and whether enough of what it's on can be seen. It starts again once it's gone. */
export function useSeen(share = 0.45) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([{ intersectionRatio, isIntersecting }]) => {
        if (intersectionRatio >= share) setSeen(true);
        else if (!isIntersecting) setSeen(false);
      },
      { threshold: [0, share] },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [share]);

  return [ref, seen];
}
