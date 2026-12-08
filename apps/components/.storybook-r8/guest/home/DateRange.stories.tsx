import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, fireEvent, userEvent, within } from "@storybook/test";
import { DateRangeControls, TripControlActions, TripControlNotice, useTripControls } from "@guest/components/R6TripControls";
import { DEFAULT_TRIP, addDay, today, type Trip } from "@guest/lib/r6Trip";
import { selectedTrip } from "./harnesses";
function DateHarness({ initialTrip = DEFAULT_TRIP }: { initialTrip?: Trip }) {
  const [trip, setTrip] = useState<Trip>({ ...initialTrip });
  const controls = useTripControls({ trip, setTrip });
  return <div className="trip-controls">
    <DateRangeControls trip={trip} prefix="date-story" onDateChange={controls.date} />
    <TripControlActions clearDates={controls.clearDates} resetGuests={controls.resetGuests} />
    <TripControlNotice notice={controls.notice} />
  </div>;
}
const meta = { title: "Guest site/Shared/Date range", component: DateRangeControls, args: { trip: DEFAULT_TRIP, onDateChange: fn() }, parameters: { guestWidth: 1000 }, render: () => <DateHarness /> } satisfies Meta<typeof DateRangeControls>;
export default meta;
type Story = StoryObj<typeof meta>;
export const NotSelected: Story = {};
export const Selected: Story = { render: () => <DateHarness initialTrip={selectedTrip()} /> };
export const CheckInOnly: Story = { render: () => <DateHarness initialTrip={{ ...DEFAULT_TRIP, checkin: addDay(today()) }} /> };
export const ClearDates: Story = {
  render: () => <DateHarness initialTrip={selectedTrip()} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Clear dates" }));
    await expect(c.getByLabelText("Check-in")).toHaveValue("");
    await expect(c.getByLabelText("Check-out")).toHaveValue("");
    await expect(c.getByLabelText("Check-out")).toHaveAttribute("min", today());
  },
};
export const LaterCheckInClearsCheckout: Story = {
  render: () => <DateHarness initialTrip={selectedTrip()} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), newCheckIn = addDay(selectedTrip().checkout);
    await fireEvent.change(c.getByLabelText("Check-in"), { target: { value: newCheckIn } });
    await expect(c.getByLabelText("Check-in")).toHaveValue(newCheckIn);
    await expect(c.getByLabelText("Check-out")).toHaveValue("");
    await expect(c.getByLabelText("Check-out")).toHaveAttribute("min", addDay(newCheckIn));
  },
};
export const RejectPastDate: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // A real interaction flushes the hook's initial notice-reset effect.
    await userEvent.click(c.getByLabelText("Check-in"));
    await fireEvent.change(c.getByLabelText("Check-in"), { target: { value: "2000-01-01" } });
    await expect(await c.findByRole("status")).toHaveTextContent("Past dates are not available.");
    await expect(c.getByLabelText("Check-in")).toHaveValue("");
  },
};
export const RejectCheckoutBeforeCheckIn: Story = {
  render: () => <DateHarness initialTrip={selectedTrip()} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), trip = selectedTrip();
    await userEvent.click(c.getByLabelText("Check-out"));
    await fireEvent.change(c.getByLabelText("Check-out"), { target: { value: trip.checkin } });
    await expect(await c.findByRole("status")).toHaveTextContent("Check-out must be after check-in.");
    await expect(c.getByLabelText("Check-out")).toHaveValue(trip.checkout);
  },
};
export const KeyboardClear: Story = {
  render: () => <DateHarness initialTrip={selectedTrip()} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Clear dates" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByLabelText("Check-in")).toHaveValue("");
    await expect(c.getByLabelText("Check-out")).toHaveValue("");
  },
};
