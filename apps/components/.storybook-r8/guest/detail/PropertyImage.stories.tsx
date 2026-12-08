import type { Meta, StoryObj } from "@storybook/react";
import { PropertyImage } from "@guest/components/R6Listing";
import { apartment } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Property image", component: PropertyImage, tags: ["autodocs"], args: { src: apartment.photo, alt: apartment.photoAlt, className: "single-hero" }, decorators: [Story => <div style={{ maxWidth: 680 }}><Story /></div>] } satisfies Meta<typeof PropertyImage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const LocalPropertyPhoto: Story = { name: "Local property photo" };
export const MissingSource: Story = { name: "Missing image source", args: { src: "" } };
export const FailedImage: Story = { name: "Failed image fallback", args: { src: "data:image/png;base64,invalid" } };
