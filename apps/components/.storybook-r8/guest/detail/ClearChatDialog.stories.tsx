import type { Meta, StoryObj } from "@storybook/react";
import { fn, expect, userEvent, within } from "@storybook/test";
import { ClearChatDialog } from "@guest/components/R6Chat";
import { apartment } from "./fixtures";
import { ClearConfirmation } from "./harnesses";
const meta = { title: "Guest site/Listing Detail/Chat/Clear confirmation dialog", component: ClearChatDialog, tags: ["autodocs"], args: { s: apartment, dialogRef: { current: null }, onKeep: fn(), onClear: fn() }, render: () => <ClearConfirmation /> } satisfies Meta<typeof ClearChatDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ConfirmationOpen: Story = { name: "Clear local chat confirmation" };
export const KeepMessages: Story = { name: "Keep messages and close", play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const dialog = await canvas.findByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Keep messages" }));
  await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  await expect(canvas.getByRole("button", { name: "Clear chat" })).toBeVisible();
} };
