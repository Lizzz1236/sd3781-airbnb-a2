import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CheckoutHeading, CheckoutProgress, CheckoutRouteNotice } from "@guest/components/guest-booking/CheckoutSections";

const meta = {
  title: "Guest site/Booking/Progress and route guard",
  component: CheckoutProgress,
  tags: ["autodocs"],
  args: { stage: 1 },
  argTypes: { stage: { control: "inline-radio", options: [1, 2, 3] } },
  parameters: { docs: { description: { component: "Production checkout headings and ordered progress. Completed steps use a check mark; only the current stage has aria-current. Direct guest or confirmation routes must first pass trip review." } } },
  render: args => <><CheckoutHeading stage={args.stage} /><CheckoutProgress {...args} /></>,
} satisfies Meta<typeof CheckoutProgress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TripReview: Story = {};
export const GuestDetailsAndPayment: Story = {
  args: { stage: 2 },
  play: async ({ canvasElement }) => {
    const progress = within(canvasElement).getByRole("list", { name: "Checkout progress" });
    const steps = within(progress).getAllByRole("listitem");
    await expect(steps[1]).toHaveAttribute("aria-current", "step");
    await expect(steps[0]).not.toHaveAttribute("aria-current");
    await expect(within(canvasElement).getByRole("heading", { level: 1 })).toHaveTextContent("Guest details & payment");
  },
};
export const Confirmation: Story = { args: { stage: 3 } };
export const GuardedDirectRoute: Story = {
  render: args => <><CheckoutHeading stage={args.stage} /><CheckoutProgress {...args} /><CheckoutRouteNotice guard /></>,
};
