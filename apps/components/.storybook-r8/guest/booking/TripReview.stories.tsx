import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "@storybook/test";
import { TripReviewPanel } from "@guest/components/guest-booking/CheckoutSections";
import { DEFAULT_TRIP, type Trip } from "@guest/lib/r6Trip";
import { BookingMain, bookingStay, validTrip } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Trip review panel",
  component: TripReviewPanel,
  tags: ["autodocs"],
  args: { s: bookingStay, trip: validTrip(), setTrip: fn(), tripIssue: "" },
  argTypes: { s: { control: false }, trip: { control: "object" }, setTrip: { control: false } },
  parameters: { docs: { description: { component: "The actual checkout trip panel: editable dates and guest counts, trip validation, and the selected property's address. Shared controls and the reserve/price card have their own stories." } } },
  render: function Render(args) {
    const [trip, setTrip] = useState<Trip>(args.trip);
    return <BookingMain><TripReviewPanel {...args} trip={trip} setTrip={next => { setTrip(next); args.setTrip(next); }} /></BookingMain>;
  },
} satisfies Meta<typeof TripReviewPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const DatesSelected: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkin = canvas.getByLabelText("Check-in");
    const checkout = canvas.getByLabelText("Check-out");
    await expect(checkin).toHaveValue(validTrip().checkin);
    await expect(checkout).toHaveValue(validTrip().checkout);
    await expect(canvas.getByRole("heading", { name: "Property address" })).toBeVisible();
  },
};
export const DatesNotSelected: Story = { args: { trip: { ...DEFAULT_TRIP } } };
export const MissingDatesError: Story = { args: { trip: { ...DEFAULT_TRIP }, tripIssue: "Choose both check-in and check-out dates." } };
export const InvalidDateOrder: Story = { args: { trip: { ...validTrip(), checkout: validTrip().checkin }, tripIssue: "Check-out must be after check-in." } };
export const FamilyTrip: Story = { args: { trip: { ...validTrip(), adults: 2, children: 2 } } };
