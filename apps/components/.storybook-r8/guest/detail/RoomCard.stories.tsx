import type { Meta, StoryObj } from "@storybook/react";
import { fn, expect, userEvent, within } from "@storybook/test";
import { RoomCard } from "@guest/components/R6Listing";
import { apartment, bedroomRoom, bedroomPhoto, hanok, hotel } from "./fixtures";
import { RoomWithTour } from "./harnesses";
const meta = { title: "Guest site/Listing Detail/Room cards", component: RoomCard, tags: ["autodocs"], args: { s: apartment, room: bedroomRoom, photo: bedroomPhoto, onEnlarge: fn() }, render: args => <div className="detail-main"><div className={"room-descriptions" + (args.s.id === "stay2572" ? " stay-room-layout" : "")}><RoomCard {...args} onEnlarge={() => {}} /></div></div> } satisfies Meta<typeof RoomCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const BedroomWithPhoto: Story = { name: "Bedroom card with actual photo and zoom", render: () => <RoomWithTour />, play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("button", { name: "Enlarge Bedroom — front view" }));
  const dialog = await canvas.findByRole("dialog");
  await expect(within(dialog).getByRole("heading", { name: "Bedroom — front view" })).toBeVisible();
  await userEvent.click(within(dialog).getByRole("button", { name: "Close photo tour" }));
} };
export const HanokReference: Story = { name: "Hanok room with matched illustration", args: { s: hanok, room: hanok.rooms[0]!, photo: undefined, references: [hanok.spaceRefs![0]!] } };
export const OfficialRoomDescription: Story = { name: "Hotel description and official room source", args: { s: hotel, room: hotel.rooms[0]!, photo: undefined, references: [] } };
export const DescriptionOnly: Story = { name: "Room description without an image", args: { photo: undefined } };
