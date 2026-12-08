import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { SiteHeader } from "@guest/components/guest-home/SiteShell";
import { ProfileHarness } from "./harnesses";
const meta = { title: "Guest site/Shared/Header and brand navigation", component: SiteHeader, args: { sampleProfile: false, openAccount: fn() }, parameters: { guestWidth: 1320 }, render: () => <ProfileHarness /> } satisfies Meta<typeof SiteHeader>;
export default meta;
type Story = StoryObj<typeof meta>;
export const DemoProfile: Story = {};
export const SampleProfileActive: Story = { render: () => <ProfileHarness initialProfile /> };
export const Mobile: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const BrandNavigationGroup: Story = {
  // Preserve the real CSS parent relation, .brand-bar > div.
  render: () => <ProfileHarness navigationOnly />,
};
export const HomeLinksAndKeyboardProfile: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("link", { name: "Home" })).toHaveAttribute("href", "#home");
    await expect(c.getByRole("link", { name: "Explore stays" })).toHaveAttribute("href", "#home");
    const trigger = c.getByRole("button", { name: "Demo profile" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = c.getByRole("dialog", { name: "Optional demo profile" });
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("heading", { name: "Try a sample profile" })).toBeVisible();
  },
};
