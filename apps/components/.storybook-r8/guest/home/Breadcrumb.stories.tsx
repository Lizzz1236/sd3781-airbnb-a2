import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { HomeBreadcrumb, StayNotFound } from "@guest/components/guest-home/SiteShell";
import { catalog, detailLink } from "@guest/lib/r6Catalog";
const stay = catalog[0]!;
const meta = { title: "Guest site/Shared/Breadcrumb and missing stay", component: HomeBreadcrumb } satisfies Meta<typeof HomeBreadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;
export const BackToHome: Story = {};
export const Listing: Story = { args: { s: stay } };
export const MissingStay: Story = { render: () => <><HomeBreadcrumb /><StayNotFound /></> };
export const Mobile: Story = { args: { s: stay }, parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const RealLinkTargets: Story = {
  args: { s: stay },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("link", { name: "Back to Home" })).toHaveAttribute("href", "#home");
    await expect(c.getByRole("link", { name: stay.name })).toHaveAttribute("href", detailLink(stay));
  },
};
