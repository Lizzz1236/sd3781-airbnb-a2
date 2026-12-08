import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { DemoProfileDialog, SampleProfileCard } from "@guest/components/guest-home/SiteShell";
import { ProfileHarness } from "./harnesses";
const meta = { title: "Guest site/Shared/Demo profile", component: DemoProfileDialog, args: { dialogRef: null, sampleProfile: false, profileNote: "", closeAccount: fn(), useSampleProfile: fn(), signOutSampleProfile: fn() }, parameters: { guestWidth: 1320 }, render: () => <ProfileHarness initiallyOpen /> } satisfies Meta<typeof DemoProfileDialog>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TrySampleProfile: Story = {};
export const ActiveProfile: Story = { render: () => <ProfileHarness initialProfile initiallyOpen initialNote="Sample guest ready." /> };
export const SignedOut: Story = { render: () => <ProfileHarness initiallyOpen initialNote="Signed out of the sample profile." /> };
export const Mobile: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const FictionalGuestCard: Story = { render: () => <SampleProfileCard /> };
export const ActivateThenSignOut: Story = {
  render: () => <ProfileHarness />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Demo profile" }));
    const dialog = within(c.getByRole("dialog", { name: "Optional demo profile" }));
    await userEvent.click(dialog.getByRole("button", { name: "Use sample profile" }));
    await expect(dialog.getByRole("heading", { name: "Sample profile active" })).toBeVisible();
    await expect(dialog.getByText("Alex Example")).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveTextContent("Sample guest ready.");
    await userEvent.click(dialog.getByRole("button", { name: "Sign out of sample profile" }));
    await expect(dialog.getByRole("heading", { name: "Try a sample profile" })).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveTextContent("Signed out of the sample profile.");
    await expect(dialog.getByRole("button", { name: "Use sample profile" })).toBeVisible();
  },
};
export const KeyboardOpenCloseAndReopen: Story = {
  render: () => <ProfileHarness />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), trigger = c.getByRole("button", { name: "Demo profile" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("dialog", { name: "Optional demo profile" })).toBeVisible();
    within(c.getByRole("dialog")).getByRole("button", { name: "Close demo profile" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByRole("dialog", { name: "Optional demo profile" })).toBeVisible();
  },
};
export const ContinueAsGuestAndReopen: Story = {
  render: () => <ProfileHarness />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), trigger = c.getByRole("button", { name: "Demo profile" });
    await userEvent.click(trigger);
    await userEvent.click(within(c.getByRole("dialog")).getByRole("button", { name: "Continue as guest" }));
    await expect(c.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await expect(c.getByRole("dialog")).toBeVisible();
  },
};
export const CloseButtonAndReopenActive: Story = {
  render: () => <ProfileHarness initialProfile />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), trigger = c.getByRole("button", { name: "Sample profile" });
    await userEvent.click(trigger);
    await userEvent.click(within(c.getByRole("dialog")).getByRole("button", { name: "Close demo profile" }));
    await expect(c.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await expect(within(c.getByRole("dialog")).getByRole("heading", { name: "Sample profile active" })).toBeVisible();
  },
};
