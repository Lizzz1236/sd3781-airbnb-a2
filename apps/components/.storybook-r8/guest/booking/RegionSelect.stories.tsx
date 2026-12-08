import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { RegionSelect } from "@guest/components/guest-booking/GuestDetails";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Country and region select",
  component: RegionSelect,
  tags: ["autodocs"],
  args: { id: "guest-residence", label: "Country / region of residence", value: "", required: true, onChange: fn() },
  argTypes: { onChange: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <BookingMain><div className="guest-fields"><RegionSelect {...args} value={value} onChange={next => { setValue(next); args.onChange(next); }} /></div></BookingMain>;
  },
  parameters: { docs: { description: { component: "The actual native checkout region selector, with the production country list and Hong Kong label. The required residence field and optional passport selector share this component." } } },
} satisfies Meta<typeof RegionSelect>;
export default meta;
type Story = StoryObj<typeof meta>;
export const RequiredEmpty: Story = {};
export const HongKongSelected: Story = { args: { value: "HK" } };
export const SouthKoreaSelected: Story = { args: { value: "KR" } };
export const OptionalPassportIssuingRegion: Story = { args: { id: "guest-issuing", label: "Passport issuing country / region (optional)", required: false } };
export const ChangeSelection: Story = {
  play: async ({ canvasElement, args }) => {
    const select = within(canvasElement).getByRole("combobox", { name: "Country / region of residence" });
    await expect(select).toBeRequired();
    await userEvent.selectOptions(select, "KR");
    await expect(select).toHaveValue("KR");
    await expect(args.onChange).toHaveBeenCalledWith("KR");
    await userEvent.selectOptions(select, "HK");
    await expect(select).toHaveValue("HK");
  },
};
