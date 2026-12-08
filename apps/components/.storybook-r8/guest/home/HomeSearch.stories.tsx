import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { HomeSearch, HomeSearchTop } from "@guest/components/guest-home/Home";
import { DEFAULT_TRIP, today } from "@guest/lib/r6Trip";
import { SearchHarness, selectedTrip } from "./harnesses";
const meta = { title: "Guest site/Home/Search", component: HomeSearch, args: { trip: DEFAULT_TRIP, setTrip: fn(), issue: "", notice: "", onSearch: fn() }, parameters: { guestWidth: 1150 }, render: () => <SearchHarness /> } satisfies Meta<typeof HomeSearch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const SelectedDates: Story = { render: () => <SearchHarness initialTrip={selectedTrip()} /> };
export const FamilyAtGuestLimit: Story = { render: () => <SearchHarness initialTrip={selectedTrip({ adults: 2, children: 2 })} /> };
export const SearchTop: Story = { render: () => <form className="r6-search" onSubmit={e => e.preventDefault()}><HomeSearchTop /></form> };
export const RequiredDates: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Search" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Choose both check-in and check-out dates.");
  },
};
export const PastDateError: Story = {
  render: () => <SearchHarness initialTrip={{ ...DEFAULT_TRIP, checkin: "2000-01-01", checkout: today() }} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Search" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Choose today or a future date.");
  },
};
export const InvalidDateOrder: Story = {
  render: () => <SearchHarness initialTrip={selectedTrip({ checkin: today(), checkout: today() })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Search" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Check-out must be after check-in.");
  },
};
export const AppliedWithKeyboard: Story = {
  render: () => <SearchHarness initialTrip={selectedTrip({ style: "Hanok" })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    c.getByRole("button", { name: "Search" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText(/^Search applied:/)).toHaveTextContent("1 stay in the collection.");
    await expect(c.getByRole("heading", { name: "Hanok stays" })).toHaveFocus();
  },
};
