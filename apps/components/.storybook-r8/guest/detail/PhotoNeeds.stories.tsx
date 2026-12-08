import type { Meta, StoryObj } from "@storybook/react";
import { RoomPhotoNeeds } from "@guest/components/R6Listing";
import { walkerhill, nest } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Photo availability notes", component: RoomPhotoNeeds, tags: ["autodocs"], args: { needs: walkerhill.photoNeeds || [] } } satisfies Meta<typeof RoomPhotoNeeds>;
export default meta;
type Story = StoryObj<typeof meta>;
export const HistoricalSuiteNote: Story = { name: "Historical suite photo date" };
export const SameRoomNote: Story = { name: "Three photos of the same hotel room", args: { needs: nest.photoNeeds || [] } };
