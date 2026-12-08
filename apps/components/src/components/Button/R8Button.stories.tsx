import { useState } from "react";
import type { MouseEventHandler } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "@storybook/test";
import { Button } from "./index";
import "../../../.storybook-r8/R8ButtonExamples.css";

// The approved plan permits implementation, not component signoff.
// Appearance and native pseudo-states belong to Button.css, via this ancestor:
// .r8-button-scope. This story stylesheet only lays out the review examples.
const FIGMA_URL =
  "https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-33755";

const examples = {
  search: {
    context: "Home page",
    heading: "Find a stay",
    description: "Try the search action after choosing dates and guests.",
    detail: "Seoul · Dates selected · 2 guests",
    label: "Search",
    variant: "primary",
    dimensions: "196 × 53 px",
    node: "3348:33789",
  },
  reserve: {
    context: "Listing detail",
    heading: "Ready to reserve",
    description: "Try the action below the stay's price summary.",
    detail: "Hanok stay · Seoul · Demo reservation",
    label: "Reserve",
    variant: "primary",
    dimensions: "332 × 47 px",
    node: "3348:34454",
  },
  "review-trip": {
    context: "Checkout · Trip details",
    heading: "Check your trip",
    description: "Review the stay and guest details before the payment step.",
    detail: "Stay selected · Guest details ready",
    label: "Review trip",
    variant: "outline",
    dimensions: "270 × 44 px",
    node: "3348:34640",
  },
  "confirm-test-payment": {
    context: "Checkout · Test payment",
    heading: "Confirm the demo",
    description: "Try the final action without sending any payment details.",
    detail: "Test mode only · No charge",
    label: "Confirm test payment",
    variant: "primary",
    dimensions: "430 × 48 px",
    node: "3348:34660",
  },
} as const;

type ExampleId = keyof typeof examples;
const exampleIds: ExampleId[] = [
  "search",
  "reserve",
  "review-trip",
  "confirm-test-payment",
];

type ExampleProps = {
  example: ExampleId;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
};

// Private React render helpers are deliberately not named CSF exports.
function ExampleCard({ example, onClick, disabled = false }: ExampleProps) {
  const [count, setCount] = useState(0);
  const specification = examples[example];
  const id = disabled ? "disabled" : example;
  const counterId = `r8-counter-${id}`;

  return (
    <section
      className={`r8-button-lab__card${disabled ? " r8-button-lab__card--disabled" : ""}`}
      aria-labelledby={`r8-heading-${id}`}
    >
      <div className="r8-button-lab__card-copy">
        <p className="r8-button-lab__context">
          {disabled ? "Native button behaviour" : specification.context}
        </p>
        <h2 id={`r8-heading-${id}`}>
          {disabled ? "Native disabled" : specification.heading}
        </h2>
        <p className="r8-button-lab__description">
          {disabled
            ? "This Search button cannot run or receive Tab focus."
            : specification.description}
        </p>
        <p className="r8-button-lab__detail">
          {disabled ? "Disabled attribute · No demo action" : specification.detail}
        </p>
      </div>
      <div className="r8-button-lab__action-area">
        <div
          className={`r8-button-lab__button-wrap r8-button-lab__button-wrap--${example}`}
          data-example={id}
          data-testid={`r8-example-${id}`}
          data-figma-node={specification.node}
          data-figma-size={specification.dimensions}
        >
          <Button
            variant={specification.variant}
            disabled={disabled}
            aria-describedby={counterId}
            onClick={(event) => {
              setCount((previous) => previous + 1);
              onClick?.(event);
            }}
          >
            {specification.label}
          </Button>
        </div>
        <div className="r8-button-lab__result-row">
          <output
            id={counterId}
            data-testid={counterId}
            data-count={count}
            aria-live="polite"
            aria-atomic="true"
          >
            Demo activations: {count}
          </output>
          <span className="r8-button-lab__dimensions">
            {specification.dimensions}
          </span>
        </div>
      </div>
    </section>
  );
}

function ButtonLab({
  onClick,
  only,
  disabledOnly = false,
}: {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  only?: ExampleId;
  disabledOnly?: boolean;
}) {
  const single = Boolean(only || disabledOnly);

  return (
    <main
      className={`r8-button-scope r8-button-lab${single ? " r8-button-lab--single" : ""}`}
      data-testid="r8-button-lab"
      lang="en"
      tabIndex={-1}
    >
      <div className="r8-button-lab__inner">
        <header className="r8-button-lab__header">
          <p className="r8-button-lab__eyebrow">R8 / Button review</p>
          <h1>{disabledOnly ? "Try native disabled" : only ? examples[only].label : "Try the buttons"}</h1>
          <p className="r8-button-lab__instructions">
            Hover to see the colour change. Press and hold, then release.
            Move the pointer away to return to normal.
          </p>
          <p className="r8-button-lab__keyboard-help">
            Use Tab to focus, then Enter or Space. Each action only updates its counter.
          </p>
          <p className="r8-button-lab__demo-note">
            Local demo · No searches, bookings or payments are made
          </p>
        </header>

        <div className="r8-button-lab__grid">
          {disabledOnly ? (
            <ExampleCard example="search" disabled onClick={onClick} />
          ) : (
            (only ? [only] : exampleIds).map((example) => (
              <ExampleCard key={example} example={example} onClick={onClick} />
            ))
          )}
        </div>

        {!single && (
          <div className="r8-button-lab__disabled-example">
            <ExampleCard example="search" disabled onClick={onClick} />
          </div>
        )}

        <footer className="r8-button-lab__footer">
          <p>Design plan revision 2 · Awaiting your hands-on review</p>
          <p>Sizes shown are desktop sizes. Widths shrink in narrow windows; heights stay fixed.</p>
        </footer>
      </div>
    </main>
  );
}

const meta = {
  title: "R8/Button",
  component: Button,
  tags: ["autodocs"],
  // Explicitly limit indexing to actual CSF stories, never render/test helpers.
  includeStories: [
    "TryButtons",
    "Search",
    "Reserve",
    "ReviewTrip",
    "ConfirmTestPayment",
    "Disabled",
    "InteractionChecks",
  ],
  args: { onClick: fn() },
  parameters: {
    layout: "fullscreen",
    controls: { disable: true },
    design: { type: "figma", url: FIGMA_URL },
    docs: {
      description: {
        component:
          "Review the existing course Button with the approved R8 revision 2 plan. TryButtons starts with zero demo activations. Interaction checks run separately. Human component signoff is pending.",
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TryButtons: Story = {
  name: "Try buttons",
  render: (args) => <ButtonLab onClick={args.onClick} />,
  // Read-only assertions: no clicks, keyboard events, hover or focus changes.
  // The first review canvas remains a clean, zero-count manual mouse lab.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId("r8-button-lab")).toHaveClass("r8-button-scope");
    for (const id of [...exampleIds, "disabled"] as const) {
      const wrapper = canvas.getByTestId(`r8-example-${id}`);
      const button = within(wrapper).getByRole("button");
      await expect(wrapper).toHaveAttribute("data-example", id);
      await expect(button.tagName).toBe("BUTTON");
      await expect(button).toHaveAttribute("type", "button");
      await expect(canvas.getByTestId(`r8-counter-${id}`)).toHaveAttribute("data-count", "0");
      if (id === "disabled") {
        await expect(button).toBeDisabled();
      } else {
        await expect(button).toBeEnabled();
        await expect(button).toHaveAccessibleName(examples[id].label);
      }
    }
  },
};

async function exerciseExample(canvasElement: HTMLElement, id: ExampleId) {
  const canvas = within(canvasElement);
  const button = within(canvas.getByTestId(`r8-example-${id}`)).getByRole("button");
  const counter = canvas.getByTestId(`r8-counter-${id}`);
  const startingCount = Number(counter.getAttribute("data-count"));

  await userEvent.hover(button);
  await expect(counter).toHaveAttribute("data-count", String(startingCount));
  // Exercise pointer down/up without assigning artificial visual state props.
  await userEvent.pointer([
    { target: button, keys: "[MouseLeft>]" },
    { target: button, keys: "[/MouseLeft]" },
  ]);
  await expect(counter).toHaveAttribute("data-count", String(startingCount + 1));
  await userEvent.unhover(button);
  await expect(counter).toHaveAttribute("data-count", String(startingCount + 1));

  button.focus({ preventScroll: true });
  await expect(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect(counter).toHaveAttribute("data-count", String(startingCount + 2));
  await userEvent.keyboard(" ");
  await expect(counter).toHaveAttribute("data-count", String(startingCount + 3));
}

function restoreFocus(document: Document, previous: Element | null) {
  const current = document.activeElement;
  if (current instanceof HTMLElement) current.blur();
  if (previous instanceof HTMLElement && previous.isConnected) {
    previous.focus({ preventScroll: true });
  }
}

async function exerciseAndRestore(
  canvasElement: HTMLElement,
  id: ExampleId,
  onClick?: MouseEventHandler<HTMLButtonElement>,
) {
  const document = canvasElement.ownerDocument;
  const previous = document.activeElement;
  try {
    await exerciseExample(canvasElement, id);
    await expect(onClick).toHaveBeenCalled();
  } finally {
    restoreFocus(document, previous);
  }
}

// Each named example is a real CSF story using the same exported course Button.
export const Search: Story = {
  render: (args) => <ButtonLab only="search" onClick={args.onClick} />,
  parameters: {
    design: { type: "figma", url: "https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-33789" },
  },
  play: async ({ args, canvasElement }) => exerciseAndRestore(canvasElement, "search", args.onClick),
};

export const Reserve: Story = {
  render: (args) => <ButtonLab only="reserve" onClick={args.onClick} />,
  parameters: {
    design: { type: "figma", url: "https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-34454" },
  },
  play: async ({ args, canvasElement }) => exerciseAndRestore(canvasElement, "reserve", args.onClick),
};

export const ReviewTrip: Story = {
  render: (args) => <ButtonLab only="review-trip" onClick={args.onClick} />,
  parameters: {
    design: { type: "figma", url: "https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-34640" },
  },
  play: async ({ args, canvasElement }) => exerciseAndRestore(canvasElement, "review-trip", args.onClick),
};

export const ConfirmTestPayment: Story = {
  render: (args) => <ButtonLab only="confirm-test-payment" onClick={args.onClick} />,
  parameters: {
    design: { type: "figma", url: "https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-34660" },
  },
  play: async ({ args, canvasElement }) => exerciseAndRestore(canvasElement, "confirm-test-payment", args.onClick),
};

export const Disabled: Story = {
  name: "Native disabled",
  args: { onClick: fn() },
  render: (args) => <ButtonLab disabledOnly onClick={args.onClick} />,
  play: async ({ args, canvasElement }) => {
    const document = canvasElement.ownerDocument;
    const previous = document.activeElement;
    const canvas = within(canvasElement);
    const button = within(canvas.getByTestId("r8-example-disabled")).getByRole("button");
    try {
      await expect(button).toBeDisabled();
      canvas.getByTestId("r8-button-lab").focus({ preventScroll: true });
      await userEvent.tab();
      await expect(button).not.toHaveFocus();
      await userEvent.click(button);
      button.focus({ preventScroll: true });
      await expect(button).not.toHaveFocus();
      await userEvent.keyboard("{Enter} ");
      await expect(canvas.getByTestId("r8-counter-disabled")).toHaveAttribute("data-count", "0");
      await expect(args.onClick).not.toHaveBeenCalled();
    } finally {
      restoreFocus(document, previous);
    }
  },
};

export const InteractionChecks: Story = {
  name: "Interaction checks",
  tags: ["!autodocs"],
  render: (args) => <ButtonLab onClick={args.onClick} />,
  parameters: {
    docs: {
      description: {
        story:
          "Automated activation tests run here, not in TryButtons. Pointer events check callbacks; use a real mouse in TryButtons to review CSS hover and pressed colours.",
      },
    },
  },
  play: async ({ args, canvasElement }) => {
    const document = canvasElement.ownerDocument;
    const previous = document.activeElement;
    const canvas = within(canvasElement);
    const disabled = within(canvas.getByTestId("r8-example-disabled")).getByRole("button");
    try {
      canvas.getByTestId("r8-button-lab").focus({ preventScroll: true });
      for (const id of exampleIds) {
        await userEvent.tab();
        await expect(within(canvas.getByTestId(`r8-example-${id}`)).getByRole("button")).toHaveFocus();
      }
      await userEvent.tab();
      await expect(disabled).not.toHaveFocus();
      await expect(disabled).toBeDisabled();
      await userEvent.click(disabled);
      await expect(args.onClick).not.toHaveBeenCalled();
      await expect(canvas.getByTestId("r8-counter-disabled")).toHaveAttribute("data-count", "0");

      for (const id of exampleIds) await exerciseExample(canvasElement, id);
      await expect(args.onClick).toHaveBeenCalled();
      await expect(canvas.getByTestId("r8-counter-disabled")).toHaveAttribute("data-count", "0");
    } finally {
      restoreFocus(document, previous);
    }
  },
};
