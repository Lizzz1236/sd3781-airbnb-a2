import { useLayoutEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import { stays } from "../../../.storybook-r8/stayData";
import { clickableCreditUrl } from "../../../.storybook-r8/source-policy";
import "../../../.storybook-r8/card-lab.css";
import { R8ListingCard } from "./R8ListingCard";

type Listing = (typeof stays)[number];

const featuredStay = stays.find((listing) => listing.id === "stay2572")!;

function listingButton(root: HTMLElement | null, id: string) {
  const cta = Array.from(
    root?.querySelectorAll<HTMLButtonElement>("button[data-listing-id]") ?? [],
  ).find((button) => button.dataset.listingId === id);
  if (cta) return cta;
  // Also supports the initial card implementation's marker on its surface.
  const card = Array.from(
    root?.querySelectorAll<HTMLElement>("[data-listing-id]") ?? [],
  ).find((element) => element.dataset.listingId === id);
  return card?.querySelector<HTMLButtonElement>("button") ?? null;
}

/** Open the existing local three-page R8 preview, not a story-specific detail UI. */
function detailUrl(id: string) {
  const url = new URL("guest-app/index.html", window.location.href);
  url.hash = `detail/${id}/overview`;
  return url.href;
}

function ListingCardLab({
  listings,
  disabled = false,
}: {
  listings: readonly Listing[];
  disabled?: boolean;
}) {
  const [selected, setSelected] = useState<Listing | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const returnId = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (selected) {
      backButton.current?.focus();
      return;
    }
    if (returnId.current) {
      const originalButton = trigger.current;
      const fallback = listingButton(root.current, returnId.current);
      (originalButton?.isConnected ? originalButton : fallback)?.focus();
      returnId.current = null;
    }
  }, [selected]);

  function viewListing(id: string) {
    const listing = listings.find((item) => item.id === id);
    if (!listing) return;
    trigger.current = listingButton(root.current, id);
    returnId.current = id;
    setSelected(listing);
  }

  const isCollection = listings.length > 1;
  const creditedListings = listings.filter((listing) => listing.id !== "stay2572");

  return (
    <div className="r8-card-lab" ref={root} data-testid="r8-card-lab">
      <header className="r8-card-lab__header">
        <p className="r8-card-lab__eyebrow">R8 / Listing Card</p>
        <h1>{isCollection ? "Korea collection" : "STAY 2572"}</h1>
        <p className="r8-card-lab__intro">
          {isCollection
            ? `${listings.length} stays · One reusable listing card`
            : "One listing card · Gangneung, South Korea"}
        </p>
      </header>

      {/* Keep the triggering CTA mounted so returning also preserves card state. */}
      <div
        className={`r8-card-lab__cards${isCollection ? "" : " r8-card-lab__cards--single"}`}
        hidden={selected !== null}
        data-testid="r8-listing-cards"
      >
        {listings.map((listing) => (
          <R8ListingCard
            key={listing.id}
            listing={listing}
            onView={viewListing}
            disabled={disabled}
          />
        ))}
      </div>

      {selected && (
        <section
          className="r8-card-lab__detail"
          aria-label={`Listing detail: ${selected.name}`}
          data-testid="r8-original-detail"
        >
          <div className="r8-card-lab__detail-toolbar">
            <button
              className="r8-card-lab__back"
              type="button"
              ref={backButton}
              onClick={() => setSelected(null)}
              data-testid="r8-back-to-cards"
            >
              <span aria-hidden="true">←</span> Back to cards
            </button>
            <span className="r8-card-lab__detail-note">Guest website preview</span>
          </div>
          <iframe
            className="r8-card-lab__frame"
            key={selected.id}
            src={detailUrl(selected.id)}
            title={`Listing detail: ${selected.name}`}
            data-listing-id={selected.id}
            data-testid="r8-listing-detail-frame"
          />
        </section>
      )}

      {creditedListings.length > 0 && (
      <details className="r8-card-lab__credits" data-testid="r8-cover-credits">
        <summary>Cover photo credits ({creditedListings.length})</summary>
        <ul>
          {creditedListings.map((listing) => {
            const sourceUrl = clickableCreditUrl(listing.photoSourceUrl);
            const licenseUrl = clickableCreditUrl(listing.photoLicenseUrl);
            return (
            <li key={listing.id}>
              {sourceUrl ? (
                <a href={sourceUrl} target="_blank" rel="noreferrer">
                  {listing.name} — original source
                </a>
              ) : (
                <span>{listing.name} — original source (credited reference; not linked)</span>
              )}
              <span>{listing.photoAuthor}</span>
              {licenseUrl ? (
                <a href={licenseUrl} target="_blank" rel="noreferrer">
                  {listing.photoLicense}
                </a>
              ) : (
                <span>{listing.photoLicense}</span>
              )}
            </li>
            );
          })}
        </ul>
      </details>
      )}
    </div>
  );
}

const meta = {
  title: "R8/Listing Card",
  tags: ["autodocs"],
  component: R8ListingCard,
  parameters: {
    layout: "fullscreen",
    controls: { include: ["disabled"] },
    actions: { disable: true },
  },
  args: {
    listing: featuredStay,
    disabled: false,
    // The lab supplies its stateful handler to every card in render.
    onView: (_id: string) => undefined,
  },
  render: ({ listing, disabled }) => (
    <ListingCardLab
      listings={[stays.find((stay) => stay.id === listing.id) ?? featuredStay]}
      disabled={disabled}
    />
  ),
} satisfies Meta<typeof R8ListingCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default story deliberately opens on the card, without an auto-click. */
export const Stay2572: Story = {
  name: "Stay 2572",
};

export const KoreaCollection: Story = {
  name: "Korea Collection",
  render: ({ disabled }) => (
    <ListingCardLab listings={stays} disabled={disabled} />
  ),
};

/** Optional test story; only this story navigates automatically. */
export const ReturnToCollection: Story = {
  name: "Return to Collection — interaction",
  tags: ["!autodocs"],
  render: ({ disabled }) => (
    <ListingCardLab listings={stays} disabled={disabled} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = stays[0]!;
    const second = stays.find((listing) => listing.id !== first.id)!;

    for (const listing of [first, second]) {
      const cta = listingButton(canvasElement, listing.id);
      await expect(cta).not.toBeNull();
      if (!cta) throw new Error(`Missing listing CTA: ${listing.id}`);
      await userEvent.click(cta);

      const frame = await canvas.findByTitle(`Listing detail: ${listing.name}`);
      await expect(frame).toHaveAttribute("src", detailUrl(listing.id));
      await expect(frame).toHaveAttribute("data-listing-id", listing.id);
      const back = canvas.getByRole("button", { name: "Back to cards" });
      await expect(back).toHaveFocus();
      await userEvent.click(back);
      await waitFor(async () => {
        await expect(canvas.queryByTestId("r8-listing-detail-frame")).toBeNull();
        await expect(cta).toHaveFocus();
        await expect(canvas.getByTestId("r8-listing-cards")).toBeVisible();
      });
    }
  },
};
