import { Button, R8_BUTTON_SCOPE } from "../Button";
import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import "./Card.css";


export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, children, ...rest },
  ref,
) {
  const classes = [
    "ds-card",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={classes} data-testid="ds-card" {...rest}>
      {children}
    </div>
  );
});

export interface R8ListingCardProps {
  listing: {
    id: string;
    name: string;
    city: string;
    country: string;
    style: string;
    rate: number;
    photo: string;
    photoAlt: string;
  };
  onView: (id: string) => void;
  disabled?: boolean;
}

export function R8ListingCard({
  listing,
  onView,
  disabled = false,
}: R8ListingCardProps) {
  return (
    <Card className="ds-card--r8-listing" data-listing-id={listing.id}>
      <img
        className="ds-card__listing-photo"
        src={listing.photo}
        alt={listing.photoAlt}
      />
      <h3 className="ds-card__listing-title">{listing.name}</h3>
      <p className="ds-card__listing-location">
        {listing.city} · {listing.country}
      </p>
      <p className="ds-card__listing-style">{listing.style}</p>
      <p className="ds-card__listing-price">
        HK${listing.rate.toLocaleString("en-HK")} / night
      </p>
      <div className={["ds-card__listing-cta", R8_BUTTON_SCOPE].join(" ")}>
        <Button
          variant="primary"
          aria-label={"View stay: " + listing.name}
          disabled={disabled}
          onClick={() => onView(listing.id)}
        >
          View stay
        </Button>
      </div>
    </Card>
  );
}
