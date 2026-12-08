import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ListingDetail } from "@guest/components/R6Listing";
import type { CatalogStay } from "@guest/lib/r6Catalog";
import type { Trip } from "@guest/lib/r6Trip";
import { apartment, hotel, hanok, nest, validTrip, IsolatedUploads } from "./fixtures";
function DetailWithLocalTabs({ s, trip, tab: initialTab }: { s: CatalogStay; trip: Trip; tab: string }) {
  const [tab, setTab] = useState(initialTab);
  return <IsolatedUploads>{uploadStorageId => <div onClick={event => {
    const link = (event.target as HTMLElement).closest(".tabs a");
    if (link instanceof HTMLAnchorElement) { event.preventDefault(); setTab(link.hash.split("/").pop() || "overview"); }
  }}><ListingDetail s={s} trip={trip} tab={tab} uploadStorageId={uploadStorageId} /></div>}</IsolatedUploads>;
}
const meta = { title: "Guest site/Listing Detail/Composition", component: ListingDetail, tags: ["autodocs"], args: { s: apartment, trip: validTrip, tab: "overview" }, render: args => <DetailWithLocalTabs {...args} />, parameters: { docs: { description: { component: "The complete current guest detail composition, not the legacy starter. Section links are intercepted only by this story harness so tabs switch within the canvas; production components, classes, dialogs, and CTA destinations are otherwise retained." } } } } satisfies Meta<typeof ListingDetail>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ApartmentOverview: Story = { name: "Apartment overview" };
export const ApartmentRooms: Story = { name: "Apartment rooms, photos, and illustrations", args: { tab: "rooms" } };
export const HotelRooms: Story = { name: "Hotel rooms and official bedroom sources", args: { s: hotel, tab: "rooms" } };
export const HanokRooms: Story = { name: "Hanok rooms and reference illustrations", args: { s: hanok, tab: "rooms" } };
export const HotelInteriorRooms: Story = { name: "Hotel interior photos and captions", args: { s: nest, tab: "rooms" } };
export const ApartmentAmenities: Story = { name: "Apartment amenities", args: { tab: "amenities" } };
export const ApartmentLocation: Story = { name: "Bilingual apartment location", args: { tab: "location" } };
export const ApartmentHost: Story = { name: "Apartment host panel", args: { tab: "host" } };
