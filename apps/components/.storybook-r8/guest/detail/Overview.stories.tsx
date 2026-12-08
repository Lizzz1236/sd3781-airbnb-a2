import type { Meta, StoryObj } from "@storybook/react";
import { ListingOverview } from "@guest/components/R6Listing";
import { apartment, hotel, validTrip, noDatesTrip } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Overview", component: ListingOverview, tags: ["autodocs"], args: { s: apartment, trip: validTrip }, decorators: [Story => <div className="detail-main"><Story /></div>] } satisfies Meta<typeof ListingOverview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ApartmentOverview: Story = { name: "Apartment description and host entry" };
export const HotelOverview: Story = { name: "Hotel description and operator entry", args: { s: hotel } };
export const TwoAdults: Story = { name: "Two adults selected", args: { trip: noDatesTrip } };
