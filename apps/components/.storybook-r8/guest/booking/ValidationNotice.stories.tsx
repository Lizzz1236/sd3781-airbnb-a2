import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CheckoutValidationNotice } from "@guest/components/guest-booking/CheckoutSections";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Validation notice",
  component: CheckoutValidationNotice,
  tags: ["autodocs"],
  args: { errors: { name: "Enter a sample full name as it would appear on ID." } },
  decorators: [Story => <BookingMain><Story /></BookingMain>],
  parameters: { docs: { description: { component: "The production form alert appears only while at least one nonempty validation error exists. Inline errors are covered with their real fields." } } },
} satisfies Meta<typeof CheckoutValidationNotice>;
export default meta;
type Story = StoryObj<typeof meta>;
export const GuestFieldError: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("Please correct the highlighted fields.");
  },
};
export const PaymentAndAgreementErrors: Story = { args: { errors: { method: "Select the test payment method.", agree: "Review your trip details before continuing." } } };
export const TripReviewError: Story = { args: { errors: { trip: "Review valid dates and guests before continuing." } } };
