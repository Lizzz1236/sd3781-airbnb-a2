import type { Meta, StoryObj } from "@storybook/react";
import { expect, fireEvent, userEvent, within } from "@storybook/test";
import { StayTile, StayGrid } from "@guest/components/guest-home/Home";
import { catalog, detailLink, money } from "@guest/lib/r6Catalog";
const privateHome = catalog.find(s => s.id === "stay2572")!;
const hanok = catalog.find(s => s.style === "Hanok")!;
const hotel = catalog.find(s => s.style === "City hotel")!;
const resort = catalog.find(s => s.style === "Resort")!;
const meta = { title: "Guest site/Home/Listing tiles and grid", component: StayTile, args: { s: privateHome }, parameters: { guestWidth: 360 } } satisfies Meta<typeof StayTile>;
export default meta;
type Story = StoryObj<typeof meta>;
export const PrivateHome: Story = {};
export const Hanok: Story = { args: { s: hanok } };
export const CityHotel: Story = { args: { s: hotel } };
export const Resort: Story = { args: { s: resort } };
export const AllStaysGrid: Story = { parameters: { guestWidth: 1320 }, render: () => <StayGrid rows={catalog} /> };
export const HanokGrid: Story = { parameters: { guestWidth: 1320 }, render: () => <StayGrid rows={catalog.filter(s => s.style === "Hanok")} /> };
export const MobileGrid: Story = { parameters: { guestWidth: 390, viewport: { defaultViewport: "mobile1" } }, render: () => <StayGrid rows={catalog} /> };
export const RealBadgePriceAndKeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement), link = c.getByRole("link");
    await expect(link).toHaveAttribute("href", detailLink(privateHome));
    await expect(c.getByRole("heading", { name: privateHome.name })).toBeVisible();
    await expect(c.getByText(privateHome.typeLabel!)).toBeVisible();
    await expect(c.getByText(money(privateHome.rate))).toBeVisible();
    await expect(c.getByRole("img", { name: name => name.startsWith(privateHome.photoAlt) })).toBeVisible();
    // Focus without activating the real detail link: the tile remains on canvas.
    link.focus();
    await expect(link).toHaveFocus();
  },
};
export const ImageFailure: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const photo = await c.findByRole("img", { name: privateHome.photoAlt, exact: true });
    await expect(photo.tagName).toBe("IMG");
    // Let PropertyImage's initial source effect settle before testing onError.
    // Hover does not activate the real detail link around the image.
    await userEvent.hover(photo);
    await fireEvent.error(photo);
    // fireEvent dispatches synchronously; React commits the fallback afterwards.
    await expect(await c.findByRole("img", { name: privateHome.photoAlt + " — image unavailable", exact: true })).toBeVisible();
    await expect(c.getByText("Property photo unavailable in this copy")).toBeVisible();
    await expect(c.getByText(money(privateHome.rate))).toBeVisible();
  },
};
