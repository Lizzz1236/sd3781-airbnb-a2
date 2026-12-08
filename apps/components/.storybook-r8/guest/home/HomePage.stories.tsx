import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, fireEvent, userEvent, within } from "@storybook/test";
import { Home } from "@guest/components/guest-home/Home";
import { catalog } from "@guest/lib/r6Catalog";
import { DEFAULT_TRIP } from "@guest/lib/r6Trip";
import { HomeHarness, selectedTrip } from "./harnesses";

const meta = { title: "Guest site/Home/Complete page", component: Home, args: { trip: DEFAULT_TRIP, setTrip: fn() }, parameters: { guestWidth: 1320 }, render: () => <HomeHarness /> } satisfies Meta<typeof Home>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const DatesAndFamily: Story = { render: () => <HomeHarness initialTrip={selectedTrip({ adults: 2, children: 2 })} /> };
export const HanokCollection: Story = { render: () => <HomeHarness initialTrip={{ ...DEFAULT_TRIP, style: "Hanok" }} /> };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: "mobile1" }, guestWidth: 390 } };
export const ApplySearch: Story = {
  render: () => <HomeHarness initialTrip={selectedTrip()} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Search" }));
    await expect(c.getByText(/^Search applied:/)).toBeVisible();
    await expect(c.getByRole("heading", { name: "Places to stay" })).toHaveFocus();
    await expect(c.getAllByRole("link").filter(link => link.classList.contains("stay-tile"))).toHaveLength(catalog.length);
  },
};
export const FilterWithKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const hanok = c.getByRole("button", { name: "Hanok" });
    hanok.focus();
    await userEvent.keyboard("{Enter}");
    await expect(hanok).toHaveAttribute("aria-pressed", "true");
    await expect(c.getByRole("heading", { name: "Hanok stays" })).toBeVisible();
    await expect(c.getAllByRole("link").filter(link => link.classList.contains("stay-tile"))).toHaveLength(catalog.filter(s => s.style === "Hanok").length);
    await userEvent.click(c.getByRole("button", { name: "All styles" }));
    await expect(c.getByRole("heading", { name: "Places to stay" })).toBeVisible();
  },
};
export const EmptyRecovery: Story = {
  render: () => <HomeHarness initialTrip={selectedTrip({ style: "No matching catalog style", children: 1 })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const before = (c.getByLabelText("Check-in") as HTMLInputElement).value;
    await expect(c.getByRole("heading", { name: "No matching stays in this collection" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Show all stays" }));
    await expect(c.getByRole("heading", { name: "Places to stay" })).toBeVisible();
    await expect(c.getByLabelText("Check-in")).toHaveValue(before);
    await expect(c.getByLabelText("children count")).toHaveTextContent("1");
    await expect(c.getAllByRole("link").filter(link => link.classList.contains("stay-tile"))).toHaveLength(catalog.length);
  },
};
export const MissingDatesError: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Search" }));
    await expect(c.getByRole("alert")).toHaveTextContent("Choose both check-in and check-out dates.");
    await fireEvent.change(c.getByLabelText("Check-in"), { target: { value: selectedTrip().checkin } });
    await expect(c.queryByRole("alert")).not.toBeInTheDocument();
    await expect(c.getByRole("heading", { name: "Places to stay" })).toBeVisible();
  },
};
