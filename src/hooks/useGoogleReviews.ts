import { useEffect, useState } from "react";

export function useGoogleReviews() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/google-reviews")
      .then((res) => res.json())
      .then((data) => {
        setCount(data.userRatingCount ?? null);
      })
      .catch(() => {});
  }, []);

  return { count };
}