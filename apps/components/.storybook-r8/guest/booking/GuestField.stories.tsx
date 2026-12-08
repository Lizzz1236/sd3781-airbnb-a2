import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { GuestField } from "@guest/components/guest-booking/GuestDetails";
import { BookingMain } from "./fixtures";

const meta = {
  title: "Guest site/Booking/Guest input field",
  component: GuestField,
  tags: ["autodocs"],
  args: { field: "name", label: "Full name as on ID", value: "", onChange: fn() },
  argTypes: { onChange: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [error, setError] = useState(args.error);
    return <BookingMain><div className="guest-fields"><GuestField {...args} value={value} error={error} onChange={next => { setValue(next); setError(undefined); args.onChange(next); }} /></div></BookingMain>;
  },
} satisfies Meta<typeof GuestField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const FullName: Story = {};
export const FilledName: Story = { args: { value: "Alex Example" } };
export const InvalidName: Story = { args: { value: "Alex123", error: "Enter a sample full name as it would appear on ID." } };
export const SampleEmail: Story = { args: { field: "email", label: "Email", type: "email", value: "alex.example@example.com", hint: "Sample: alex.example@example.com" } };
export const InternationalPhone: Story = { args: { field: "phone", label: "Main phone · international country code", type: "tel", value: "+1 202 555 0147", hint: "Include + and country code, e.g. +1 202 555 0147" } };
export const CorrectInvalidName: Story = {
  args: { value: "Alex123", error: "Enter a sample full name as it would appear on ID." },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", { name: "Full name as on ID" });
    await expect(input).toHaveAttribute("aria-describedby", "error-name");
    await userEvent.clear(input);
    await userEvent.type(input, "Alex Example");
    await expect(input).toHaveValue("Alex Example");
    await expect(input).toHaveAttribute("aria-invalid", "false");
  },
};
