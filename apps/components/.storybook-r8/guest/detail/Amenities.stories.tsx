import type { Meta, StoryObj } from "@storybook/react";
import { ListingAmenities } from "@guest/components/R6Listing";
import { apartment, hotel } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Amenities", component: ListingAmenities, tags: ["autodocs"], args: { s: apartment }, decorators: [Story => <div className="detail-main"><Story /></div>] } satisfies Meta<typeof ListingAmenities>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ApartmentAmenities: Story = { name: "Apartment amenities" };
export const HotelAmenities: Story = { name: "Hotel amenities", args: { s: hotel } };
export const AwaitingVerification: Story = { name: "Amenities awaiting verification", args: { s: { ...hotel, amenities: [] } } };
