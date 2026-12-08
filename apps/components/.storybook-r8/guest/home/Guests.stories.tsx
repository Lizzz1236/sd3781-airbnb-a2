import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { GuestCountControls, GuestStepper, TripControlActions, TripControlNotice, useTripControls, type GuestKind } from "@guest/components/R6TripControls";
import { DEFAULT_TRIP, type Trip } from "@guest/lib/r6Trip";
function GuestsHarness({ initialTrip = DEFAULT_TRIP, kind }: { initialTrip?: Trip; kind?: GuestKind }) {
  const [trip, setTrip] = useState<Trip>({ ...initialTrip });
  const controls = useTripControls({ trip, setTrip });
  return <div className="trip-controls">
    {kind ? <div className="guest-pair"><GuestStepper kind={kind} trip={trip} setTrip={setTrip} /></div> : <GuestCountControls trip={trip} setTrip={setTrip} />}
    <TripControlActions clearDates={controls.clearDates} resetGuests={controls.resetGuests} />
    <TripControlNotice notice={controls.notice} />
  </div>;
}
const meta = { title: "Guest site/Shared/Guest steppers", component: GuestCountControls, args: { trip: DEFAULT_TRIP, setTrip: fn() }, parameters: { guestWidth: 1150 }, render: () => <GuestsHarness /> } satisfies Meta<typeof GuestCountControls>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Adults: Story = { render: () => <GuestsHarness kind="adults" /> };
export const Children: Story = { render: () => <GuestsHarness kind="children" /> };
export const MinimumDisabled: Story = {
  render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 1 }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Decrease adults" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Decrease children" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Decrease adults" }));
    await expect(c.getByLabelText("adults count")).toHaveTextContent("1");
    const increment = c.getByRole("button", { name: "Increase adults" });
    increment.focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByLabelText("adults count")).toHaveTextContent("2");
    await expect(c.getByRole("button", { name: "Decrease adults" })).toBeEnabled();
  },
};
export const MaximumDisabled: Story = {
  render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 2, children: 2 }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Increase adults" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Increase children" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Increase children" }));
    await expect(c.getByLabelText("children count")).toHaveTextContent("2");
    await userEvent.click(c.getByRole("button", { name: "Decrease children" }));
    await expect(c.getByRole("button", { name: "Increase adults" })).toBeEnabled();
    await expect(c.getByRole("button", { name: "Increase children" })).toBeEnabled();
  },
};
export const FourAdults: Story = { render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 4 }} /> };
export const OneAdultThreeChildren: Story = { render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 1, children: 3 }} /> };
export const KeyboardSkipsDisabled: Story = {
  render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 1 }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const adults = c.getByRole("button", { name: "Increase adults" });
    adults.focus();
    await userEvent.tab();
    await expect(c.getByRole("button", { name: "Increase children" })).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(c.getByLabelText("children count")).toHaveTextContent("1");
  },
};
export const ResetGuests: Story = {
  render: () => <GuestsHarness initialTrip={{ ...DEFAULT_TRIP, adults: 1, children: 3 }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Reset guests" }));
    await expect(c.getByLabelText("adults count")).toHaveTextContent("2");
    await expect(c.getByLabelText("children count")).toHaveTextContent("0");
    await expect(c.getByRole("button", { name: "Decrease children" })).toBeDisabled();
  },
};
