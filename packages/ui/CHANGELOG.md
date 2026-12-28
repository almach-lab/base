# @almach/ui

## 3.14.1

### Patch Changes

- auto release from cb3495b..4771b4d
- 3e3e265: `Input.Currency` with `locale` or `fractionDigits`: in a currency without decimals (IDR, JPY), a decimal mark typed at the end of the amount now stays visible until the field is left, and digits typed after it are dropped. Before, the mark was ignored and those digits joined the whole number, so "1,250,000.5" in IDR became 12,500,005. A mark typed in the middle of the number is still ignored.

## 3.14.0

### Minor Changes

- auto release from 7d11533..cfc26b0
- 4b2e095: `Input.Currency` takes `locale` (a BCP 47 tag such as `"id-ID"`, `"en-US"`, `"ja-JP"`) and `fractionDigits`. With either, the amount is shown with the locale's grouping and decimal separators ("Rp 1.117.608.440", "1.250.000,5"; `"en-US"` when only `fractionDigits` is set), typing keeps only the locale's decimal mark and regroups as you type, decimals stop at the currency's digits (`fractionDigits`, else the currency's, else Intl's; none for IDR and JPY), the default placeholder is zero in that format ("0" for IDR), and pasting "Rp 15.000", "IDR 15.000,50" or "$1,250.75" works. In pasted text with both "." and ",", the last is the decimal; with one kind, the locale's own decimal mark is a decimal unless exactly three digits follow it in a currency without decimals ("1,500" in id-ID with IDR is 1500, "1.500" in en-US with USD is 1.5), and any other mark groups only before exactly three digits. Pasted extra decimals round half up. `CurrencyDef` gains an optional `fractionDigits`, set to 0 for JPY, KRW, VND, CLP, IDR, HUF and COP in the built-in list so every browser agrees. Without `locale` and `fractionDigits` nothing changes.

## 3.13.0

### Minor Changes

- auto release from 2568cbc..1686189
- ba0d720: `Input.Currency` and `CurrencySelect` take `labels` (`CurrencyPickerLabels`: title, search, clear search, empty, popular, all) so the currency picker can be translated.

## 3.12.0

### Minor Changes

- auto release from 9f883c3..96195aa
- 7ffbee8: New `CurrencySelect`: the currency picker on its own (`variant="field"` for a full-width field, `"inline"` for a compact flag + code trigger), sharing one searchable list with `Input.Currency`: a bottom sheet on phones, a popover elsewhere. The list's group labels are now sentence case ("Popular", "All currencies") instead of uppercase eyebrows, and every row keeps its flag column aligned.

### Patch Changes

- 10150fd: `Input.Currency`: the currency list scrolls in the phone sheet again. The sheet body is now the only scroller (a nested scroll area wouldn't pan inside the sheet on iOS), with the search bar pinned to its top.

## 3.11.0

### Minor Changes

- auto release from 439984b..301b675
- e72a038: `Input.Currency`: the currency list opens in a bottom sheet on phones instead of a popover that could run off the screen, with roomier rows. The desktop popover is capped to the viewport width. The default flag is now the country's emoji flag (`CurrencyFlagEmoji`, newly exported), falling back to the two-letter badge for codes without a flag.

## 3.10.1

### Patch Changes

- cf862c5: Publish via npm trusted publishing (OIDC).

## 3.10.0

### Minor Changes

- auto release from 973b08e..375271f

## 3.9.0

### Minor Changes

- auto release from 973b08e..9a54a54

## 3.8.5

### Patch Changes

- auto release from 3ef8d88..7ac0763

## 3.8.4

### Patch Changes

- auto release from 548c78a..afd1bc3
- a5c160f: `Modal`'s close button now sits in the `Modal.Header` row on desktop, centred
  on the title's first line, instead of at a fixed `top-4 right-4` offset that
  never lined up with the title (and drifted further when the header held a
  back button). Without a `Modal.Header` the dialog keeps its corner button.

## 3.8.3

### Patch Changes

- auto release from e35b895..8c8280d
- eb9bdc7: Smoother sheets and tidier modal spacing.

  - `Button variant="ghost"` no longer draws the base `shadow-xs`. A ghost
    button has no surface, so the shadow showed up as a faint line under ghost
    rows stacked in a list (menus, pickers, settings rows).
  - `Modal.Body` gets its full bottom padding when it is the last section on
    desktop. The dialog's close button is rendered after the sections, so the
    `:last-child` check never matched; it now uses `:last-of-type`.
  - `Drawer` runs on its own clock: `--theme-motion-drawer-duration` (default
    320ms) and `--theme-motion-drawer-ease` (default the iOS sheet curve,
    `cubic-bezier(0.32,0.72,0,1)`). The backdrop fades on the same clock, and the
    sheet unmounts slightly after the exit finishes so its last frames are never
    cut.
  - Dismissing a drawer by dragging continues the exit from where the finger let
    go instead of snapping back to the resting position first.

## 3.8.2

### Patch Changes

- auto release from 531e72e..f402dde

## 3.8.1

### Patch Changes

- auto release from 6a7b304..e5d72e6

## 3.8.0

### Minor Changes

- auto release from 2f561ab..bbc81f8
- adc0386: Structured, resizable Modal layout, Card surface variants, and a soft ToggleGroup.

  **Modal**

  - `Modal.Content` takes `size` — `"sm" | "default" | "lg" | "xl" | "2xl"` —
    mapping to desktop max widths of `max-w-sm`, `lg`, `2xl`, `3xl` and `5xl`.
    The size classes are exported as `modalSizeVariants`. The mobile drawer is
    unaffected.
  - `Modal.Content` is now a flex column capped at `max-h-[min(88svh,56rem)]`.
    `Modal.Header` and `Modal.Footer` stay pinned and `Modal.Body` scrolls
    between them, so long content no longer pushes the actions off screen.
  - `Modal.Body` animates its height whenever its content grows or shrinks,
    using a ResizeObserver. The first measurement is applied without a
    transition, and reduced motion is respected. Height stays put during the
    open and close zoom so the panel does not resize while it fades. Opt out
    with `animateHeight={false}`. `className` now applies to the inner content
    box. `Modal.AnimatedViewContainer` shares the same implementation.
  - Desktop open and close is a shadcn-style fade and 95% zoom. The centering
    translate is not part of that animation, so the panel does not jump. The
    mobile drawer slides on `translate` for the same reason. Closing a
    multi-view modal waits until the panel has left before restoring the
    default view.
  - `Modal.Title` and `Modal.Description` wire `aria-labelledby` and
    `aria-describedby` on the content automatically, only when they are
    rendered. For a visually hidden title, render
    `<Modal.Title className="sr-only">`.
  - New exported types: `ModalContentProps`, `ModalBodyProps`.

  **Visual change:** `Modal.Content` is now borderless on desktop, and its
  padding moved from the content box to the sections — Header, Body and Footer
  each own their horizontal padding (`px-6` on desktop, `px-5` in the mobile
  drawer). Custom children placed directly inside `Modal.Content`, outside
  those sections, no longer inherit padding; wrap them in `Modal.Body`.

  **Card**

  `Card` takes `variant` — `"default" | "flat" | "muted" | "ghost"`. `default`
  is unchanged and keeps the border. `flat` is `bg-card` with `shadow-sm` and no
  border, `muted` is a borderless `bg-muted` surface, and `ghost` is
  transparent. `CardProps` is now exported.

  **ToggleGroup**

  `ToggleGroup` takes `variant="soft"`: a borderless `rounded-lg bg-muted p-1`
  shell where the selected item is raised with `bg-background shadow-xs`,
  matching the pill Tabs list. `Toggle` has a matching `variant="soft"`, which
  items pick up automatically inside a soft group.

  **Fixes**

  - `Select.Value` shows the selected item's label on first render. Items now
    stay mounted (hidden) while the list is closed, so their labels register
    before the first open instead of the trigger showing the raw value.
  - `Badge` renders a `<span>` (was `<div>`) so it is valid inside buttons and
    inline text. Its ref type is now `HTMLSpanElement`.
  - `Switch`'s unselected track uses `bg-input` instead of `bg-muted`, so it
    stays visible on muted surfaces.
  - Menu items (DropdownMenu, Menubar, context menus) size only icons without
    an explicit `size-*` class, so a small icon inside a nested Badge keeps its
    own size.

## 3.7.0

### Minor Changes

- auto release from 4d292aa..f9f5fdf
- 5f81d5f: Modernize the chart components, and fix a colour palette that failed its own accessibility checks.

  **Palette**

  The chart tokens were re-stepped against the dataviz validator rather than by
  eye. The previous dark palette **failed** the lightness band — four of five
  hues sat above it and glared on a dark surface, because they were the light
  steps lightened rather than chosen for dark. The light palette threw a
  contrast warning, with four of five hues below 3:1 against the surface.

  Both now pass every check in both modes: lightness band, chroma floor, CVD
  separation of adjacent pairs, the normal-vision floor, and 3:1 contrast.
  Lightness deliberately zigzags across the five hues, since equal-lightness
  hues collapse into each other under deuteranopia — an earlier candidate with
  uniform lightness dropped the violet/cyan pair to ΔE 0.7. Dark mode has its
  own steps rather than a mechanical flip of the light ones.

  Hues are unchanged, so series keep their identity; the steps moved.

  **Marks**

  The series wrappers now carry the mark specs, so callers stop restating them:
  2px lines with dots hidden and an 8px active marker ringed in the surface
  colour, bars with a 4px rounded data-end anchored to the baseline, a 2px
  surface gap between stacked segments via `stacked`, and pie slices separated
  the same way. `Chart.LineSeries` and friends were previously raw recharts
  primitives with no defaults. They still accept every recharts prop, and the
  unstyled primitives remain exported as the escape hatch.

  This is safe on recharts 3, which registers children through its store; on
  recharts 2 the same wrappers would have broken chart discovery.

  **Chrome**

  Gridlines were dashed, which reads as a threshold or projection when it is
  just a grid. They are now solid hairlines, horizontal only. Axes are
  recessive, the legend renders swatches with text in ink tokens rather than
  series colours, and `Chart.Tooltip` takes a `cursor` of `line`, `band` or
  `none` for the crosshair, bar highlight or neither. `Chart.TooltipContent`
  gains an optional total row for stacked charts.

## 3.6.0

### Minor Changes

- auto release from 910e9f0..7918c6c
- a3a97f9: Add 20 components and fix three token bugs that only affected consumers.

  **New components**

  - Inputs: `Slider`, `Toggle` / `ToggleGroup`, `NumberField`, `InputOtp`,
    `TimeField`, `ColorPicker`, `Input.Color`, `FileUpload`
  - Display: `Meter`, `Empty`, `Stepper`
  - Layout: `Accordion`, `Breadcrumb`, `Resizable`, `Toolbar`
  - Overlay: `HoverCard`, `Menubar`, `NavigationMenu`
  - Data: `Pagination` (plus the exported `getPaginationRange` helper), `Tree`

  `Input.Color` mounts on the `Input` compound alongside `Input.Date` and
  `Input.Currency`. It pairs an inline swatch trigger with the popover picker and
  keeps the text field editable, so a colour can be typed or pasted; a draft that
  does not parse is reverted on blur rather than emitted. `format` drives both the
  displayed text and `onChange`, and the alpha slider appears only for formats
  that can carry alpha. Modern space-separated notation (`hsl(43 90% 44%)`,
  `rgb(59 130 246 / 0.5)`) is accepted for `value`, `defaultValue` and
  `swatches` — React Aria's parser only takes the comma form — and a swatch that
  still cannot be parsed is dropped rather than thrown during render. Also
  exported standalone as `InputColor`.

  All follow the existing conventions — `forwardRef`, `displayName`, `cva`
  variants, shared `_styles` tokens, and React Aria Components wherever a
  primitive exists. `Menubar` reuses `DropdownMenu`'s items, and
  `NavigationMenu` is built on `HoverCard`, so item styling stays shared.

  **`Skeleton`**

  Gains shape variants (`rect`, `text`, `circle`, `button`, `input`, `avatar`)
  and a `Skeleton.Text` part for multi-line paragraph placeholders. Existing
  `className`-only usage is unchanged, but the root is now always
  `aria-hidden="true"`.

  **Popover fixes**

  - Clicking outside a popover now closes it. React Aria derives outside-press
    dismissal from `isDismissable`, which it computes as `!isNonModal` — so the
    non-modal popovers this library ships never dismissed on an outside click.
    Going modal instead would trap focus and lock page scrolling, so the
    dismissal is handled in the wrapper; presses on the trigger are ignored,
    since React Aria already toggles there.
  - `Popover.Close` worked: it previously returned `null`, silently dropping
    whatever you put inside it. It now renders a button (or clones an `asChild`
    child) wired to dismiss the popover.

  **Consistent motion**

  Every overlay, expand and layout transition now reads the same three theme
  variables, so `--theme-motion-overlay-duration`,
  `--theme-motion-interactive-duration` and `--theme-motion-ease-standard`
  actually retune the whole library:

  - New tokens in `_motion.ts`: `MOTION_OVERLAY_RAC` and
    `MOTION_OVERLAY_RAC_SLIDE` for React Aria overlays, `MOTION_COLLAPSE` for
    expand/collapse, `MOTION_LAYOUT` for width and height changes, plus
    `motionVar()` and `MOTION_OVERLAY_DURATION_MS` for inline styles.
  - Popover, Tooltip, DropdownMenu and HoverCard previously rewrote the
    `data-state` tokens into `data-entering` ones with `String.replaceAll` at
    runtime; they now use the React Aria tokens directly.
  - Dialog dropped its private 260ms duration and easing literals, Modal and
    Drawer their duplicated easing strings, and Accordion, Collapsible, Sidebar,
    Carousel, Stepper, CurrencyInput and SwipeButton their hardcoded
    `duration-*` / bare `transition-*` classes.
  - The skeleton shimmer reads `--theme-motion-shimmer-duration` (default 2s)
    rather than a baked-in 2s.

  Deliberate spring curves in `SwipeButton` and `SwipeActions` are left as they
  are — they are physical, not themeable.

  **`Toaster`**

  Now accepts Sonner's props, so position, duration and the close button are
  configurable instead of hardcoded, plus a `width` prop. Sonner's container
  rule is `width: var(--width)`, which collapses to `auto` when nothing defines
  that variable — long titles then ran past the edge of the toast instead of
  wrapping. `--width` is set explicitly, and the title and description wrap.
  The redundant inline `style` that duplicated the class overrides is gone.

  **Field standardization**

  The plain `Input` and `Textarea` spread onto a real `<input>`, so browser
  attributes always worked there. The composite fields build their own inner
  inputs and had closed prop types, so they silently swallowed autofill hints,
  keyboard hints and form association — several could not even take a `name`,
  which meant they could not participate in a plain form at all.

  - New `FieldBrowserProps` contract (`name`, `autoComplete`, `inputMode`,
    `enterKeyHint`, `spellCheck`, `autoCapitalize`, `autoCorrect`, `autoFocus`,
    `readOnly`, `required`, `form`), applied to `Input.Date`,
    `Input.DateRange` and `Input.Currency`.
  - Those three now render hidden inputs when `name` is set, posting the parsed
    value rather than the on-screen text: `Input.Date` posts an ISO string,
    `Input.DateRange` posts `${name}From` / `${name}To`, and `Input.Currency`
    posts the amount plus `${name}Currency`.
  - Autofilled fields keep their theme colours. Chrome paints
    `:-webkit-autofill` with its own background and ignores `background-color`,
    so `FIELD_AUTOFILL` fakes the fill with an inset shadow via Tailwind's
    `autofill:` variant. It is applied to the shared field bases, and reaches
    the inner inputs of composite fields through `FIELD_GROUP`.

  **Token fixes**

  - `@almach/ui/styles` now declares `@custom-variant dark`. It previously
    lived only in the docs app, so `dark:` utilities silently did nothing for
    anyone importing the stylesheet on its own.
  - The derived radius scale (`--radius-sm` … `--radius-3xl`) ships with the
    package instead of being redefined per app, so `rounded-md` and friends
    track `--radius`.
  - `--theme-motion-interactive-duration`, `--theme-motion-overlay-duration`
    and `--theme-motion-ease-standard` are now defined. Components already
    read them through `var()` and were falling back to inline literals, so
    overriding them had no effect.
  - `--color-sidebar-primary-foreground`, `--color-sidebar-accent-foreground`
    and `--color-sidebar-ring` are mapped in `@theme`; the underlying
    variables existed but no utility was generated for them.

  **Package changes**

  - Per-component subpaths in `exports` are now generated from the component
    files, adding the four that had drifted out (`sidebar`, `month-picker`,
    `input-date-range`, `swipe-button`).
  - Removes six dependencies with no imports anywhere in the source:
    `framer-motion`, `embla-carousel-react`, `embla-carousel-autoplay`,
    `date-fns`, `react-aria`, `react-stately`. Depend on them directly if your
    app was relying on them being hoisted.

## 3.5.1

### Patch Changes

- auto release from f317484..4d5576f
- 4d5576f: Fix `MonthPicker` nav-arrow buttons using `icon-sm` (h-8) while the month/year triggers are `h-9` — both now use `icon` size so the row has a single consistent height.

## 3.5.0

### Minor Changes

- auto release from 0244fcb..91e252f

## 3.4.0

### Minor Changes

- auto release from 24e325c..5b9abae
- 24e325c: Add `MonthPicker` component (month/year dropdowns with prev/next arrows) and make `Input.DateRange` stack responsively on narrow viewports instead of clipping.

## 3.3.3

### Patch Changes

- auto release from 2d16fdd..19bd2e9
- 19bd2e9: Fix focus loss inside `Dialog`/`Drawer` while typing, and a batch of related correctness bugs found in a cross-component pass:

  - `Dialog` / `Drawer`: the keydown/focus-restore effect depended on `setOpen`, so any parent re-render that recreated `onOpenChange` (e.g. typing into a controlled input inside the modal) tore the effect down and its cleanup stole focus back to the trigger button — every keystroke unfocused the active input. The effect now only depends on `mounted`.
  - `Select`: closing via Escape, clicking an item, or selecting in `Select.Searchable` never restored focus to the trigger, dropping focus to `<body>` and breaking tab order.
  - `Input.Currency`: typing in the middle of a formatted amount always kicked the caret to the end because thousand-separator reformatting didn't preserve cursor position.
  - `Input.DateRange`: editing one side (`from`/`to`) could suppress a later, unrelated external update to the other side due to both skip-sync flags being set on every edit instead of just the changed side.
  - `TagInput`: reaching `max` tags unmounted the input, dropping focus to `<body>` and making the container's focus-on-click handler a permanent no-op.
  - `Carousel`: keyboard arrow navigation never fired — the keydown listener was attached to the scrollable content div instead of the focusable `role="region"` element.
  - `Table` (`DataTable`): pagination was uncontrolled internally (hardcoded `pageIndex: 0`, no `onPaginationChange`), so Next/Previous were silent no-ops.
  - `SwipeButton`: every arrow-key press snapped the thumb back to start and fired `onFail`, making keyboard-only completion impossible. Keyboard presses now accumulate position; success/fail is resolved on blur.
  - `SwipeActions`: `touch-action` was computed once on mount and never recalculated if action slots changed later; a pending full-swipe snap-back timer wasn't cancelled if a new drag started within its 300ms window, causing a visible jump.

## 3.3.2

### Patch Changes

- auto release from e204d02..c0f4b16

## 3.3.1

### Patch Changes

- auto release from 904716b..eb09803
- eb09803: Fix `Input.Date` and `Input.DateRange` focus/typing bugs:

  - Clicking padding/gaps inside the field no longer jumps to the first segment — it focuses whichever segment is nearest the click (previously any such click on `Input.DateRange` jumped to the "from" group's first field even when clicking near "to").
  - Segment focus now only advances to the next segment once the current one is fully typed (month/day/year all require their full digit count) instead of guessing early on a single ambiguous digit, so typing stays in the segment you're editing until it's complete.

## 3.3.0

### Minor Changes

- auto release from 3391866..1d028d1

## 3.2.0

### Minor Changes

- auto release from 1a9b1e2..32ba4a4

## 3.1.0

### Minor Changes

- auto release from 9738fa5..bdc6e22

## 2.2.0

### Minor Changes

- auto release from 547e6df..1a05024

## 2.1.5

### Patch Changes

- auto release from a8ccc04..3448c12

## 2.1.4

### Patch Changes

- auto release from 6824af6..3a2e9ca

## 2.1.2

### Patch Changes

- auto release from 06bf754..2f8f0dd
- 06bf754: Fix `Dialog.Content` applying its desktop rounded-corner treatment below the `md` breakpoint (now square until `md:`, matching where `Modal` switches to rendering `Drawer` instead). Fix `Drawer`'s panel inheriting an unintended `border` from the shared `DIALOG_SURFACE` token that `Dialog` also uses.

  Tighten `exactOptionalPropertyTypes` correctness on optional controlled-value props across `Sidebar.MenuButton`/`MenuItem`, `Select`, `Tabs`, `Calendar`, `Input.Currency`, `Progress`, `TagInput`, `Dialog`, `Drawer`, `Popover`, `Modal`, and `Command.Dialog` (`value`/`selected`/`open`/`defaultOpen`-shaped props now correctly accept `T | undefined`, not just absence of the key).

  Remove unsound `any` casts in `Button` (href/anchor prop spreading) and `DropdownMenu` (`asChild` trigger child), and non-null assertions in `Input.DateRange`'s segment ref lookup — no behavior change, all internal type-soundness fixes.

## 2.1.0

### Minor Changes

- c8f1bff: Add `Input.DateRange` — a two-field (from/to) segmented date-range input sharing one bordered field, with continuous keyboard navigation across both groups and an optional `withCalendar` two-month range picker popover. Uses the existing `DateRange` type and `Calendar` `mode="range"`.

  Add `size` (`"sm" | "default" | "lg"`) support to `Input.Date` and `Input.Currency`, matching the base `Input` component.

  Fix: `Input`'s `rightElement` icon (e.g. the password-visibility toggle, or any icon passed via `rightElement`) rendered unpositioned and overlapped the input text at `sm` and `default` sizes. The positioning class was built at runtime via `.replace("left", "right")`, which Tailwind's static content scanner can never see, so the `right-*` utility was never generated. Replaced with a static per-size class map.

  Standardize `Input.Date`'s container onto the shared `FIELD_GROUP`/`fieldErrorClass` tokens (previously hand-rolled, causing `rounded-lg` instead of the rest of the library's `rounded-md`, and a slightly different focus/error ring implementation).

### Patch Changes

- auto release from 11f8c8c..5be8875

## 2.0.0

### Major Changes

- Release v2 — UI standardization, docs overhaul, and aligned package versions.

### Patch Changes

- Updated dependencies
  - @almach/utils@2.0.0

## 1.0.0

### Major Changes

- auto release from 3b8fdc2..229907b
- edfb7ad: ### Breaking changes

  - **Removed exports:** `Combobox` and `LayeredCard` (use `Select` and `Card` instead).
  - **`SwipeButton`:** `resetOnSuccess` now defaults to `true` (was `false`); `resetDelay` defaults to `800ms` (was `1200ms`).
  - **`Popover`:** `isNonModal` now defaults to `true` for dropdown-style overlays.
  - **Shared tokens:** several components moved to `_styles.ts` shared class tokens (visual/API surface unchanged for most).

  ### Fixes & improvements
  - Swipe button pointer capture, geometry sync, and spring-back reset.
  - Drawer panel horizontal padding; currency input popover interaction.
  - Select and component standardization across the library.

## 0.3.15

### Patch Changes

- auto release from f167ee2..e573be7

## 0.3.14

### Patch Changes

- auto release from 3bdd0ae..2962da4
- Updated dependencies
  - @almach/utils@0.0.4

## 0.3.13

### Patch Changes

- auto release from f95fcf0..66d87f9
- Updated dependencies
  - @almach/utils@0.0.3

## 0.3.12

### Patch Changes

- auto release from 3bdd0ae..d8ea8b3

## 0.3.11

### Patch Changes

- auto release from 119bc1e..2c42cc3

## 0.3.10

### Patch Changes

- auto release from 3bdd0ae..119bc1e

## 0.3.9

### Patch Changes

- auto release from 3bdd0ae..3b9d7ed

## 0.3.8

### Patch Changes

- auto release from d920f22..f3be10f

## 0.3.7

### Patch Changes

- auto release from 47303d1..134472c

## 0.3.6

### Patch Changes

- auto release from ccb1ea5..598b1a1

## 0.3.5

### Patch Changes

- auto release from 669ed68..8ba6998

## 0.3.4

### Patch Changes

- auto release from be1a39b..e0fe2ea

## 0.3.3

### Patch Changes

- auto release from a8c4d5d..f0732a2

## 0.3.2

### Patch Changes

- auto release from 72b9252..4a9a89f

## 0.3.1

### Patch Changes

- auto release from 22170c9..72b9252

## 0.3.0

### Minor Changes

- Enhance Switch component styles and functionality with improved visual design and interaction states.

## 0.2.0

### Minor Changes

- auto release from 205258a..1cdb1f3

## 0.1.1

### Patch Changes

- auto release from 2404ed9..0ccc096

## 0.1.0

### Minor Changes

- auto release from 0d702a3..ef123b3

## 0.0.10

### Patch Changes

- auto release from 229e7f1..9afe2b7

## 0.0.9

### Patch Changes

- auto release from 8fa54bb..eddacb5

## 0.0.8

### Patch Changes

- auto release from c501a96..3080752

## 0.0.7

### Patch Changes

- auto release from ba7d6a2..bae156a

## 0.0.6

### Patch Changes

- Align theme tokens and customizer output to channel-based CSS variables and ensure consistent light/dark Tailwind token consumption.

## 0.0.5

### Patch Changes

- auto release from 82e035d..391a0fd

## 0.0.4

### Patch Changes

- auto release from 93e2593..8f30350

## 0.0.3

### Patch Changes

- Fix Sonner CSS import behavior to improve SSR compatibility across frameworks (Astro/Next/Remix) by avoiding runtime CSS loading pitfalls.

## 0.0.2

### Patch Changes

- auto release from dcdaaf0..8e847f7
- Updated dependencies
  - @almach/utils@0.0.2

## 0.0.1

### Patch Changes

- Reset release baseline to 0.0.1.
