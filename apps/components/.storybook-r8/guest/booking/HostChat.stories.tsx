import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import { PropertyChat, localChatStorageKey } from "@guest/components/R6Chat";
import { bookingStay, validTrip } from "./fixtures";

// Preserve any preexisting demo messages and restore them when the story unmounts.
const storageKey = localChatStorageKey(bookingStay.id);
function chatStorage({ draft = "", message = "" } = {}) {
  const previous = localStorage.getItem(storageKey);
  const previousDraft = localStorage.getItem(storageKey + ".draft");
  localStorage.removeItem(storageKey);
  localStorage.removeItem(storageKey + ".draft");
  if (draft) localStorage.setItem(storageKey + ".draft", draft);
  if (message) localStorage.setItem(storageKey, JSON.stringify([{ id: "storybook-sample", text: message, time: Date.now() }]));
  return () => {
    if (previous === null) localStorage.removeItem(storageKey); else localStorage.setItem(storageKey, previous);
    if (previousDraft === null) localStorage.removeItem(storageKey + ".draft"); else localStorage.setItem(storageKey + ".draft", previousDraft);
  };
}
const meta = {
  title: "Guest site/Booking/Local host chat",
  component: PropertyChat,
  tags: ["autodocs"],
  args: { s: bookingStay, trip: validTrip() },
  argTypes: { s: { control: false } },
  beforeEach: () => chatStorage(),
  parameters: { docs: { description: { component: "The actual guest-site PropertyChat reached from confirmation. Messages and drafts stay on this device. Stories temporarily seed only this property's local demo keys and restore previous values on cleanup; no message is sent to a host." } } },
} satisfies Meta<typeof PropertyChat>;
export default meta;
type Story = StoryObj<typeof meta>;
export const EmptyConversation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Save message locally" })).toBeDisabled();
    await expect(canvas.getByRole("log", { name: "Conversation messages" })).toBeVisible();
  },
};
export const DraftMessage: Story = {
  beforeEach: () => chatStorage({ draft: "Sample question: what is the check-in time?" }),
};
export const SavedLocalMessage: Story = {
  beforeEach: () => chatStorage({ message: "Sample question: what is the check-in time?" }),
};
export const SendAndClearLocally: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Your message" });
    await userEvent.type(input, "Sample question: what is the check-in time?");
    await expect(canvas.getByRole("button", { name: "Save message locally" })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Save message locally" }));
    await expect(within(canvas.getByRole("log", { name: "Conversation messages" })).getByText("Sample question: what is the check-in time?")).toBeVisible();
    await expect(input).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Clear chat" }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Keep messages" }));
    await expect(dialog).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear chat" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Clear messages" }));
    await expect(dialog).not.toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Clear chat" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Save message locally" })).toBeDisabled();
    await expect(input).toHaveFocus();
  },
};
export const ClearChatDialog: Story = {
  beforeEach: () => chatStorage({ message: "Sample question: what is the check-in time?" }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Clear chat" }));
    await expect(canvas.getByRole("dialog")).toBeVisible();
  },
};
