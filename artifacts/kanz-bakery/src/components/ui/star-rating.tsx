import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  max?: number;
  className?: string;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  size?: number;
}

export function StarRating({ 
  rating, 
  max = 5, 
  className, 
  interactive = false,
  onRatingChange,
  size = 16
}: StarRatingProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {Array.from({ length: max }).map((_, i) => {
        const value = i + 1;
        const filled = value <= Math.round(rating);
        return (
          <Star
            key={i}
            size={size}
            className={cn(
              "transition-colors",
              filled ? "fill-primary text-primary" : "fill-muted text-muted-foreground",
              interactive ? "cursor-pointer hover:fill-primary/80" : ""
            )}
            onClick={() => interactive && onRatingChange?.(value)}
          />
        );
      })}
    </div>
  );
}
