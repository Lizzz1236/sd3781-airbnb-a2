import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { TripControls, TripControlNotice } from "@guest/components/R6TripControls";
import { DEFAULT_TRIP, type Trip } from "@guest/lib/r6Trip";
import { selectedTrip } from "./harnesses";
function TripHarness({ initialTrip = DEFAULT_TRIP }: { initialTrip?: Trip }) {
  const [trip, setTrip] = useState<Trip>({ ...initialTrip });
  return <TripControls prefix="shared-trip" trip={trip} setTrip={setTrip} />;
}
const meta = { title: "Guest site/Shared/Trip controls", component: TripControls, args: { trip: DEFAULT_TRIP, setTrip: fn() }, parameters: { guestWidth: 1150 }, render: () => <TripHarness /> } satisfies Meta<typeof TripControls>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Selected: Story = { render: () => <TripHarness initialTrip={selectedTrip()} /> };
export const FamilyAtLimit: Story = { render: () => <TripHarness initialTrip={selectedTrip({ adults: 2, children: 2 })} /> };
export const Mobile: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const ClearKeepsGuestsResetKeepsDates: Story = {
  render: () => <TripHarness initialTrip={selectedTrip({ adults: 1, children: 3 })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), original = selectedTrip();
    await userEvent.click(c.getByRole("button", { name: "Reset guests" }));
    await expect(c.getByLabelText("Check-in")).toHaveValue(original.checkin);
    await expect(c.getByLabelText("Check-out")).toHaveValue(original.checkout);
    await expect(c.getByLabelText("adults count")).toHaveTextContent("2");
    await userEvent.click(c.getByRole("button", { name: "Increase children" }));
    await userEvent.click(c.getByRole("button", { name: "Clear dates" }));
    await expect(c.getByLabelText("Check-in")).toHaveValue("");
    await expect(c.getByLabelText("children count")).toHaveTextContent("1");
  },
};
export const AlreadyClearNotice: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Clear dates" }));
    await expect(c.getByRole("status", { name: "" })).toHaveTextContent("Dates cleared.");
  },
};
export const DatesClearedStatus: Story = { render: () => <div className="trip-controls"><TripControlNotice notice="Dates cleared." /></div> };
export const GuestsResetStatus: Story = { render: () => <div className="trip-controls"><TripControlNotice notice="Guests reset to 2 adults." /></div> };
