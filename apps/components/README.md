# Stay collection · Storybook

Open **Guest site** in the sidebar for the components used on the three guest pages. **Shared** contains navigation, guest profiles, dates and steppers; **Home** covers search, filters and listing tiles; **Listing Detail** covers property information, rooms and photography, price summaries, and local host chat; **Booking** covers guest details, validation, test payment and confirmation. Stories import the React components from `../stays/src`, with the same CSS and local photos as the website. **R8** preserves the original Figma-based Button and Listing Card review stories and their links.

## Run locally

From `apps/components`, use Node.js 22 and pnpm. Install both sets of locked dependencies, then start Storybook or build the static site:

```sh
npm ci --prefix ../stays --no-audit --no-fund
pnpm install --frozen-lockfile
pnpm storybook
# or for the static build:
pnpm build-storybook:r8
pnpm verify:r8
```

The static output is `storybook-static`. In the R8 card stories, **View stay** opens the current guest build for the selected property. Checkout stories use sample guest details and test payments only. Host messages are local examples and do not contact a host.

## Actual review records

`docs/plans/components/Button.md` and `Card.md` retain the actual approved implementation plans. `docs/reviews/Button-R8.md` records the student's acceptance of demonstrated mouse color effects. It does not attest independent student keyboard or disabled tests. `docs/reviews/Card-R8.md` still records finished-component student review as pending. Starter Icon and Text plans remain identified as starter-spec plans, not student approvals of new assignment work.

Automated checks do not change any human-review record. Do not use `ds:review` or starter approval commands on behalf of the student. The original Button story UI still requests hands-on review; the later recorded mouse-effect response remains in the actual review file.

## Source provenance and exclusions

The received starter release is attributed in `docs/provenance.json`; `docs/DS-STARTER-README.md` preserves the upstream README with its private-network guide URLs omitted. The archive commit identifier is an upstream identifier, not a commit created for this delivery.

`.ds/source.json` retains starter `SAMPLEKEY123` sample data plus explicit local R8 overrides. `.ds/semantic.json`, generated token CSS/JSON, lock and provenance are preserved. They are not presented as bound variables imported from the student's entire Figma design. The existing Inter files and OFL notice are included with the component source.
