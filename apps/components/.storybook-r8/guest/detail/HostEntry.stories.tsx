import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { HostEntry } from "@guest/components/R6Listing";
import { apartment, hotel } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Property contact entry", component: HostEntry, tags: ["autodocs"], args: { s: apartment } } satisfies Meta<typeof HostEntry>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ApartmentOperator: Story = { name: "Apartment operator", play: async ({ canvasElement }) => {
  await expect(within(canvasElement).getByRole("link", { name: "Message operator" })).toHaveAttribute("href", "#detail/stay2572/chat");
} };
export const HotelOperator: Story = { name: "Hotel operator", args: { s: hotel } };
export const PropertyNameFallback: Story = { name: "Property name when operator is unavailable", args: { s: { ...hotel, operator: "" } } };
