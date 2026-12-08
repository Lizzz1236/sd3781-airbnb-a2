import type { Meta, StoryObj } from "@storybook/react";
import { ListingTitle } from "@guest/components/R6Listing";
import { apartment, hanok, hotel } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Title", component: ListingTitle, tags: ["autodocs"], args: { s: apartment }, parameters: { docs: { description: { component: "The production title line: property type, name, and city/country. Fixtures come from the current guest catalog." } } } } satisfies Meta<typeof ListingTitle>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Apartment: Story = { name: "Apartment title" };
export const Hanok: Story = { name: "Hanok title", args: { s: hanok } };
export const Hotel: Story = { name: "Hotel title", args: { s: hotel } };
