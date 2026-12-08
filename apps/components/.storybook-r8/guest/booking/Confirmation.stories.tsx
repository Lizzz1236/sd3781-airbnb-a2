import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { SampleTripConfirmation } from "@guest/components/guest-booking/CheckoutSections";
import { BookingMain, bookingStay, validTrip } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Sample trip confirmation",
  component: SampleTripConfirmation,
  tags: ["autodocs"],
  args: { s: bookingStay, trip: validTrip() },
  argTypes: { s: { control: false } },
  decorators: [Story => <BookingMain><Story /></BookingMain>],
  parameters: { docs: { description: { component: "The production success panel displays the selected stay, trip dates and guests, TEST card, and property address. No booking is created and no charge is made." } } },
} satisfies Meta<typeof SampleTripConfirmation>;
export default meta;
type Story = StoryObj<typeof meta>;
export const DemoComplete: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Sample trip confirmation" })).toBeVisible();
    await expect(canvas.getByText("Payment method: TEST card")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Property address" })).toBeVisible();
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};
export const FamilyTrip: Story = { args: { trip: { ...validTrip(), adults: 2, children: 2 } } };
export const SoloTrip: Story = { args: { trip: { ...validTrip(), adults: 1, children: 0 } } };
