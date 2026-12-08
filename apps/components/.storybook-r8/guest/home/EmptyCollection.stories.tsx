import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { HomeEmpty } from "@guest/components/guest-home/Home";
import { catalog } from "@guest/lib/r6Catalog";
const meta = { title: "Guest site/Home/Empty collection", component: HomeEmpty, args: { collectionCount: catalog.length, onShowAll: fn() } } satisfies Meta<typeof HomeEmpty>;
export default meta;
type Story = StoryObj<typeof meta>;
export const NoMatchingStyle: Story = {};
export const NoKoreanStaysInSource: Story = { args: { collectionCount: 0 } };
export const KeyboardRecoveryAction: Story = {
  play: async ({ args, canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Show all stays" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onShowAll).toHaveBeenCalledOnce();
    await expect(c.getByRole("heading", { name: "No matching stays in this collection" })).toBeVisible();
  },
};
