import { CurrencySelect, type CurrencyValue, Input, Label } from "@almach/ui";
import * as React from "react";
import { ComponentDoc } from "../../component-doc";

export function CurrencyInputPage() {
  return (
    <ComponentDoc
      name="Input.Currency"
      description="Currency input with an inline selector. 36 currencies, searchable with Popular / All groups. Fully customisable flag display via renderFlag — plug in CDN images, SVG libraries, or any React node."
      examples={[
        {
          title: "Default",
          description:
            "Defaults to USD. Click the flag/code button to change currency.",
          preview: (
            <div className="w-full max-w-xs">
              <Input.Currency />
            </div>
          ),
          code: `<Input.Currency />`,
        },
        {
          title: "Controlled",
          description:
            "Bind value and onChange to manage amount and currency in state.",
          preview: <ControlledExample />,
          code: `const [val, setVal] = React.useState({ amount: 1234.5, currency: "EUR" });

<Input.Currency value={val} onChange={setVal} />
{val.amount !== null && (
  <p className="text-sm text-muted-foreground">
    {val.currency} {val.amount.toLocaleString()}
  </p>
)}`,
        },
        {
          title: "Locale",
          description:
            'Pass locale to show and type amounts the local way: "1.250.000,5" in id-ID, "1,250.75" in en-US. While typing, only the locale\'s decimal mark starts decimals, up to the currency\'s digits (none for IDR and JPY, so it is ignored there); every other separator is dropped and the groups are put back for you. Pasting "Rp 15.000", "IDR 15.000,50" or "$1,250.75" strips the symbol or code. In pasted text with both "." and ",", the last one is the decimal. With only one kind, the locale\'s own decimal mark is a decimal unless exactly three digits follow it in a currency without decimals ("1,500" in id-ID with IDR is 1500; "1.500" in en-US with USD is 1.5); any other mark groups when exactly three digits follow it and is a decimal otherwise ("12.5" in id-ID is 12,5). Pasted decimals beyond the currency\'s round half up. onChange still emits a number.',
          preview: <LocaleExample />,
          code: `const [rupiah, setRupiah] = React.useState({ amount: 1117608440, currency: "IDR" });
const [dollars, setDollars] = React.useState({ amount: 1250.75, currency: "USD" });

<Input.Currency locale="id-ID" value={rupiah} onChange={setRupiah} />
<Input.Currency locale="en-US" value={dollars} onChange={setDollars} />`,
          centered: false,
        },
        {
          title: "With label",
          description:
            "Pair with a Label using a matching id for accessibility.",
          preview: (
            <div className="w-full max-w-xs space-y-1.5">
              <Label htmlFor="price-demo">Price</Label>
              <Input.Currency id="price-demo" />
            </div>
          ),
          code: `<Label htmlFor="price">Price</Label>
<Input.Currency id="price" />`,
          centered: false,
        },
        {
          title: "Error state",
          description:
            "Pass error to show a destructive border and focus ring.",
          preview: (
            <div className="w-full max-w-xs space-y-1.5">
              <Label htmlFor="price-err" required>
                Amount
              </Label>
              <Input.Currency
                id="price-err"
                error
                value={{ amount: null, currency: "USD" }}
              />
              <p className="text-xs text-destructive">
                Please enter a valid amount.
              </p>
            </div>
          ),
          code: `<Label htmlFor="price" required>Amount</Label>
<Input.Currency id="price" error />
<p className="text-xs text-destructive">Please enter a valid amount.</p>`,
          centered: false,
        },
        {
          title: "Disabled",
          description:
            "Prevents interaction with both the amount field and currency selector.",
          preview: (
            <div className="w-full max-w-xs">
              <Input.Currency
                value={{ amount: 9999, currency: "GBP" }}
                disabled
              />
            </div>
          ),
          code: `<Input.Currency value={{ amount: 9999, currency: "GBP" }} disabled />`,
        },
        {
          title: 'currencySelector="readonly"',
          description:
            "Currency is fixed — shows as a static badge with no dropdown. Amount remains editable.",
          preview: (
            <div className="w-full max-w-xs">
              <Input.Currency
                value={{ amount: 100000, currency: "IDR" }}
                currencySelector="readonly"
              />
            </div>
          ),
          code: `<Input.Currency value={{ amount: 100000, currency: "IDR" }} currencySelector="readonly" />`,
        },
        {
          title: 'currencySelector="hidden"',
          description:
            "Entire selector hidden — only the symbol and amount are shown.",
          preview: (
            <div className="w-full max-w-xs">
              <Input.Currency
                value={{ amount: 100000, currency: "IDR" }}
                currencySelector="hidden"
              />
            </div>
          ),
          code: `<Input.Currency value={{ amount: 100000, currency: "IDR" }} currencySelector="hidden" />`,
        },
        {
          title: "CDN image flags",
          description:
            "Pass renderFlag to use real flag images from flagcdn.com (or any source).",
          preview: <CdnFlagExample />,
          code: `<Input.Currency
  renderFlag={(code) => (
    <img
      src={\`https://flagcdn.com/w20/\${code.toLowerCase()}.png\`}
      width={20}
      height={15}
      alt={code}
      className="rounded-sm object-cover"
    />
  )}
/>`,
        },
        {
          title: "Currency search",
          description:
            "Open the selector and type to filter by code, name, or symbol.",
          preview: <SearchExample />,
          code: `// Open the dropdown and search "kr" to find NOK, SEK, DKK
<Input.Currency />`,
        },
        {
          title: "CurrencySelect",
          description:
            'The selector on its own, with the same list: a bottom sheet on phones, a popover elsewhere. Use variant="inline" for a compact flag + code trigger.',
          preview: <CurrencySelectExample />,
          code: `const [currency, setCurrency] = React.useState("EUR");

<CurrencySelect value={currency} onValueChange={setCurrency} />
<CurrencySelect variant="inline" value={currency} onValueChange={setCurrency} />`,
          centered: false,
        },
        {
          title: "Custom currency list",
          description: "Supply a custom currencies array to restrict options.",
          preview: <CustomCurrenciesExample />,
          code: `import { CURRENCIES } from "@almach/ui";

const LIMITED = CURRENCIES.filter((c) =>
  ["USD", "EUR", "GBP"].includes(c.code)
);

<Input.Currency currencies={LIMITED} />`,
        },
      ]}
      props={[
        {
          name: "value",
          type: "{ amount: number | null; currency: string }",
          description:
            "Controlled value — the numeric amount and ISO currency code.",
        },
        {
          name: "onChange",
          type: "(value: { amount: number | null; currency: string }) => void",
          description:
            "Called on every amount keystroke and on currency change.",
        },
        {
          name: "defaultCurrency",
          type: "string",
          default: '"USD"',
          description:
            "Initial currency code when uncontrolled (no value prop). Ignored when value is supplied — use value.currency instead.",
        },
        {
          name: "currencies",
          type: "CurrencyDef[]",
          description:
            "Override the currency list. Defaults to the built-in CURRENCIES (36 entries). Mark currencies with popular: true to show them in the 'Popular' group, and set fractionDigits to fix how many decimals a currency takes with locale.",
        },
        {
          name: "locale",
          type: "string",
          description:
            'BCP 47 locale for the amount, e.g. "id-ID", "en-US", "ja-JP". Sets the grouping and decimal separators shown and accepted, and limits decimals to the currency\'s digits (fractionDigits prop, else CurrencyDef.fractionDigits, else Intl; IDR and JPY have none). Negative amounts are not accepted, as without it. Omit it and fractionDigits to keep the fixed "1,234.56" format.',
        },
        {
          name: "fractionDigits",
          type: "number",
          description:
            'Decimals allowed for the selected currency, overriding its own (e.g. 0 for IDR). Turns on the same typing, paste and display rules as locale, in "en-US" when locale is not set.',
        },
        {
          name: "placeholder",
          type: "string",
          default: '"0.00"',
          description:
            'Placeholder shown in the amount field when empty. With locale or fractionDigits, defaults to zero in that locale and currency ("0,00", or "0" for IDR).',
        },
        {
          name: "renderFlag",
          type: "(countryCode: string, currency: CurrencyDef) => ReactNode",
          default: "<CurrencyFlagEmoji /> (emoji flag, code badge when none)",
          description:
            "Custom flag renderer. Receives the ISO 3166-1 alpha-2 country code and the full CurrencyDef. Use for CDN images, SVG flag libraries, or any React node. Return null to hide.",
        },
        {
          name: "currencySelector",
          type: '"editable" | "readonly" | "hidden"',
          default: '"editable"',
          description:
            'Controls the left selector. "editable" = dropdown; "readonly" = static badge, no dropdown; "hidden" = selector removed entirely.',
        },
        {
          name: "error",
          type: "boolean",
          default: "false",
          description:
            "Applies destructive border and focus ring; sets aria-invalid on the amount input.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Disables both the amount input and the currency selector button.",
        },
        {
          name: "id",
          type: "string",
          description:
            "Forwarded to the inner amount input for label association.",
        },
        {
          name: "className",
          type: "string",
          description: "Extra classes applied to the outer wrapper div.",
        },
      ]}
    />
  );
}

/* ── Demos ────────────────────────────────────────────────────────────────── */

function CurrencySelectExample() {
  const [currency, setCurrency] = React.useState("EUR");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="currency-select-demo">Default currency</Label>
        <CurrencySelect
          id="currency-select-demo"
          value={currency}
          onValueChange={setCurrency}
        />
      </div>
      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
        <CurrencySelect
          variant="inline"
          value={currency}
          onValueChange={setCurrency}
        />
        <span className="tabular-nums">120.00</span>
      </div>
    </div>
  );
}

function ControlledExample() {
  const [val, setVal] = React.useState({ amount: 1234.5, currency: "EUR" });
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input.Currency value={val} onChange={setVal} />
      {val.amount !== null && (
        <p className="text-sm text-muted-foreground">
          {val.currency}{" "}
          <span className="font-medium text-foreground tabular-nums">
            {val.amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </p>
      )}
    </div>
  );
}

function LocaleExample() {
  const [rupiah, setRupiah] = React.useState<CurrencyValue>({
    amount: 1117608440,
    currency: "IDR",
  });
  const [dollars, setDollars] = React.useState<CurrencyValue>({
    amount: 1250.75,
    currency: "USD",
  });
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="locale-id-demo">Total tagihan</Label>
        <Input.Currency
          id="locale-id-demo"
          locale="id-ID"
          value={rupiah}
          onChange={setRupiah}
        />
        <p className="text-xs text-muted-foreground tabular-nums">
          amount: {String(rupiah.amount)}
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="locale-en-demo">Invoice total</Label>
        <Input.Currency
          id="locale-en-demo"
          locale="en-US"
          value={dollars}
          onChange={setDollars}
        />
        <p className="text-xs text-muted-foreground tabular-nums">
          amount: {String(dollars.amount)}
        </p>
      </div>
    </div>
  );
}

function SearchExample() {
  const [val, setVal] = React.useState({
    amount: null as number | null,
    currency: "NOK",
  });
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input.Currency value={val} onChange={setVal} />
      <p className="text-xs text-muted-foreground">
        Try searching "kr" to find NOK, SEK, DKK — or "peso" for Latin
        currencies.
      </p>
    </div>
  );
}

function CustomCurrenciesExample() {
  const [val, setVal] = React.useState({
    amount: null as number | null,
    currency: "USD",
  });
  const limited = React.useMemo(
    () => [
      {
        code: "USD",
        symbol: "$",
        name: "US Dollar",
        countryCode: "US",
        popular: true,
      },
      {
        code: "EUR",
        symbol: "€",
        name: "Euro",
        countryCode: "EU",
        popular: true,
      },
      {
        code: "GBP",
        symbol: "£",
        name: "British Pound",
        countryCode: "GB",
        popular: true,
      },
    ],
    [],
  );
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input.Currency value={val} onChange={setVal} currencies={limited} />
      <p className="text-xs text-muted-foreground">
        Only USD, EUR, GBP available.
      </p>
    </div>
  );
}

function CdnFlagExample() {
  const [val, setVal] = React.useState({
    amount: null as number | null,
    currency: "USD",
  });
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input.Currency
        value={val}
        onChange={setVal}
        renderFlag={(code) => (
          <img
            src={`https://flagcdn.com/w20/${code.toLowerCase()}.png`}
            width={20}
            height={15}
            alt={code}
            className="rounded-sm object-cover"
          />
        )}
      />
      <p className="text-xs text-muted-foreground">
        Flags via flagcdn.com — swap for any SVG library.
      </p>
    </div>
  );
}
