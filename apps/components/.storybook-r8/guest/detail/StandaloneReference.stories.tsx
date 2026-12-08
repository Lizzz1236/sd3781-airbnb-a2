import type { Meta, StoryObj } from "@storybook/react";
import { StandaloneSpaceReference } from "@guest/components/R6Listing";
import { hotel, bathroomReference } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Standalone space reference", component: StandaloneSpaceReference, tags: ["autodocs"], args: { s: hotel, spaceName: "Guest bathroom", references: [bathroomReference] }, decorators: [Story => <div className="detail-main"><div className="room-descriptions"><Story /></div></div>] } satisfies Meta<typeof StandaloneSpaceReference>;
export default meta;
type Story = StoryObj<typeof meta>;
export const HotelBathroom: Story = { name: "Hotel bathroom separate from named bedrooms" };
