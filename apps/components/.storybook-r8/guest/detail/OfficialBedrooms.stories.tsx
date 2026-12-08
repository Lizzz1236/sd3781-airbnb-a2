import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { OfficialBedroomPhotos } from "@guest/components/R6RoomReferences";
import { hotel, nest, walkerhill } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Official hotel bedroom sources", component: OfficialBedroomPhotos, tags: ["autodocs"], args: { bedrooms: hotel.officialBedrooms }, parameters: { docs: { description: { component: "Production source-link rows use the real official hotel records. No original remote image is embedded or fetched; links open only when deliberately followed." } } } } satisfies Meta<typeof OfficialBedroomPhotos>;
export default meta;
type Story = StoryObj<typeof meta>;
export const HotelSources: Story = { name: "Hotel original image and room sources", play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const links = canvas.getAllByTestId("official-bedroom-image-link");
  await expect(links[0]).toHaveAttribute("target", "_blank");
  await expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
  await expect(links[0]).toHaveAttribute("href", hotel.officialBedrooms![0]!.imageUrl);
} };
export const GalleryAndRoomFallback: Story = { name: "Nest Hotel official bedroom sources", args: { bedrooms: nest.officialBedrooms } };
export const WalkerhillSources: Story = { name: "Walkerhill official bedroom sources", args: { bedrooms: walkerhill.officialBedrooms } };
export const PageOnlySource: Story = { name: "Official page without an original-image link", args: { bedrooms: [{ ...hotel.officialBedrooms![0]!, imageUrl: "" }] } };
