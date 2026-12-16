export function StarCounter({ stars }: { stars: number }) {
  return (
    <p className="star-counter" aria-live="polite" aria-label={`目前有 ${stars} 顆星星`}>
      <span aria-hidden="true">★</span> {stars}
    </p>
  );
}
