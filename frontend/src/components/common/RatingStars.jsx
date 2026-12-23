import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 14 }) {
  return (
    <div className="flex items-center gap-0.5 text-accent">
      {[1,2,3,4,5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(rating) ? 'fill-accent' : 'fill-transparent text-line'} />
      ))}
    </div>
  );
}
