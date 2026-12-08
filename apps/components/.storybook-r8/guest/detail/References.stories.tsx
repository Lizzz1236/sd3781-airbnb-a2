import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import { SpaceReferenceGallery } from "@guest/components/R6RoomReferences";
import { apartment, kitchenReferences, hanokReferences } from "./fixtures";
const meta = { title: "Guest site/Listing Detail/Reference illustrations", component: SpaceReferenceGallery, tags: ["autodocs"], args: { spaceName: "Full kitchen", references: kitchenReferences }, parameters: { docs: { description: { component: "The production bare illustration gallery. Existing catalog assignments and supplied image contents are retained; illustrations are not described as operator-verified photos." } } } } satisfies Meta<typeof SpaceReferenceGallery>;
export default meta;
type Story = StoryObj<typeof meta>;
export const KitchenIllustration: Story = { name: "Kitchen illustration" };
export const BathroomIllustration: Story = { name: "Bathroom illustration", args: { spaceName: "Two full bathrooms", references: apartment.spaceRefs!.filter(reference => reference.room === "Two full bathrooms") } };
export const HanokReferenceSet: Story = { name: "Hanok illustration set", args: { spaceName: "Hanok spaces", references: hanokReferences } };
export const EnlargeAndClose: Story = { name: "Enlarge and close an illustration", play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByTestId("space-reference-enlarge"));
  const dialog = await canvas.findByRole("dialog");
  await expect(within(dialog).getByRole("heading", { name: "Full kitchen · Kitchen island · oak and white" })).toBeVisible();
  await userEvent.click(within(dialog).getByRole("button", { name: "Close image" }));
  await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  await expect(canvas.getByTestId("space-reference-enlarge")).toHaveFocus();
} };
