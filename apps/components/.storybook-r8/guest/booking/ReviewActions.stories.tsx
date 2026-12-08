import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { TripReviewActions } from "@guest/components/guest-booking/CheckoutSections";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Review actions",
  component: TripReviewActions,
  tags: ["autodocs"],
  args: { review: fn(), sampleProfile: false, openAccount: fn() },
  argTypes: { review: { control: false }, openAccount: { control: false } },
  decorators: [Story => <BookingMain><Story /></BookingMain>],
} satisfies Meta<typeof TripReviewActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const GuestAndOptionalProfile: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Optional demo profile" }));
    await expect(args.openAccount).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await expect(args.review).toHaveBeenCalled();
  },
};
export const WithSampleProfile: Story = { args: { sampleProfile: true } };
