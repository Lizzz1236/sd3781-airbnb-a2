import type { Meta, StoryObj } from "@storybook/react";
import { ListingHostPanel } from "@guest/components/R6Listing";
import { apartment, hotel } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Host panel", component: ListingHostPanel, tags: ["autodocs"], args: { s: apartment }, decorators: [Story => <div className="detail-main"><Story /></div>] } satisfies Meta<typeof ListingHostPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ApartmentContact: Story = { name: "Apartment contact and local message CTA" };
export const HotelOperator: Story = { name: "Hotel operator and official contact", args: { s: hotel } };
export const InformationUnavailable: Story = { name: "Unverified operator fallback", args: { s: { ...hotel, operator: "", hostNote: "" } } };
