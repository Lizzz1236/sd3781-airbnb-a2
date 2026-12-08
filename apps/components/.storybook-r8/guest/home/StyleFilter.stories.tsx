import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { HomeStyleFilter, HomeStyleChip, homeStyles } from "@guest/components/guest-home/Home";
import { DEFAULT_TRIP, type Trip } from "@guest/lib/r6Trip";
function FilterHarness({ initialStyle = "All styles" }: { initialStyle?: string }) {
  const [trip, setTrip] = useState<Trip>({ ...DEFAULT_TRIP, style: initialStyle });
  return <HomeStyleFilter trip={trip} setTrip={setTrip} />;
}
function ChipHarness({ initialSelected = false }: { initialSelected?: boolean }) {
  const [selected, setSelected] = useState(initialSelected);
  return <div className="chips"><HomeStyleChip style="Hanok" selected={selected} onSelect={() => setSelected(true)} /></div>;
}
const meta = { title: "Guest site/Home/Style filter", component: HomeStyleFilter, args: { trip: DEFAULT_TRIP, setTrip: fn() }, render: () => <FilterHarness /> } satisfies Meta<typeof HomeStyleFilter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const AllStyles: Story = {};
export const HanokSelected: Story = { render: () => <FilterHarness initialStyle="Hanok" /> };
export const ResortSelected: Story = { render: () => <FilterHarness initialStyle="Resort" /> };
export const MobileWrap: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } } };
export const UnselectedChip: Story = { render: () => <ChipHarness /> };
export const SelectedChip: Story = { render: () => <ChipHarness initialSelected /> };
export const KeyboardSelection: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), hanok = c.getByRole("button", { name: "Hanok" });
    await expect(c.getAllByRole("button")).toHaveLength(homeStyles.length);
    hanok.focus();
    await userEvent.keyboard(" ");
    await expect(hanok).toHaveAttribute("aria-pressed", "true");
    await expect(c.getByRole("button", { name: "All styles" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(c.getByRole("button", { name: "Resort" }));
    await expect(hanok).toHaveAttribute("aria-pressed", "false");
    await expect(c.getByRole("button", { name: "Resort" })).toHaveAttribute("aria-pressed", "true");
  },
};
