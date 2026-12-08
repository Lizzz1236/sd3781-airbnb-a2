import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { GuestCheckoutActions } from "@guest/components/guest-booking/CheckoutSections";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Guest checkout actions",
  component: GuestCheckoutActions,
  tags: ["autodocs"],
  args: { backToReview: fn() },
  argTypes: { backToReview: { control: false } },
  decorators: [Story => <BookingMain><form noValidate onSubmit={event => event.preventDefault()}><Story /></form></BookingMain>],
  parameters: { docs: { description: { component: "The production submit and back-to-review action group. Full validation, clearing guest data, and edit navigation are exercised in the guest form and checkout flow stories." } } },
} satisfies Meta<typeof GuestCheckoutActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CompleteAndEdit: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Complete demo checkout" })).toHaveAttribute("type", "submit");
    await userEvent.click(canvas.getByRole("button", { name: "Back to trip review" }));
    await expect(args.backToReview).toHaveBeenCalled();
  },
};
