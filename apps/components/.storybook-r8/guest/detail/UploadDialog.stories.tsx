import type { Meta, StoryObj } from "@storybook/react";
import { fn, expect, userEvent, within } from "@storybook/test";
import { MoreRoomPhotos, RoomPhotosDialog } from "@guest/components/R6Listing";
import { apartment } from "./fixtures";
import { UploadDialog } from "./harnesses";
const meta = { title: "Guest site/Listing Detail/More photos and upload dialog", component: MoreRoomPhotos, subcomponents: { RoomPhotosDialog }, tags: ["autodocs"], args: { s: apartment, galleryUrl: apartment.officialGalleryUrl || apartment.officialUrl, onAdd: fn() }, render: () => <UploadDialog /> } satisfies Meta<typeof MoreRoomPhotos>;
export default meta;
type Story = StoryObj<typeof meta>;
export const AddPhotosEntry: Story = { name: "More photos entry CTA" };
export const EditorDialogOpen: Story = { name: "Upload editor dialog open", render: () => <UploadDialog initiallyOpen /> };
export const OpenAndFinish: Story = { name: "Open upload editor and finish", play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("button", { name: "Add room photos for STAY 2572" }));
  const dialog = await canvas.findByRole("dialog", { name: "Add photos for STAY 2572" });
  await expect(within(dialog).getByRole("button", { name: "Add photo" })).toBeDisabled();
  await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
  await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
} };
