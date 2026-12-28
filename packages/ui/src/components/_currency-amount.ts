/* ── Without a locale (unchanged since before `locale` existed) ───────────── */

export function parseAmount(raw: string): number | null {
  const str = raw.trim().replace(/,/g, "");
  if (!str) return null;
  const n = parseFloat(str);
  return Number.isNaN(n) ? null : n;
}

/**
 * Always formats with "." as the decimal point and "," as the thousands
 * separator — matching what `parseAmount`/`applyThousandSeparator` assume
 * while typing. Deliberately NOT locale-aware: `Intl.NumberFormat(undefined, …)`
 * would pick up the browser/OS locale, and in locales where "," is the
 * decimal separator (e.g. id-ID, most of Europe) the displayed value and the
 * typing parser would disagree on every edit — the field looks "stuck"
 * because each keystroke gets reinterpreted as a different number.
 * Pass `locale` to `Input.Currency` for locale-aware formatting.
 */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Apply thousand-separator to the integer part while the user types. */
function applyThousandSeparator(raw: string): string {
  if (!raw) return "";
  const dotIdx = raw.indexOf(".");
  const intPart = dotIdx >= 0 ? raw.slice(0, dotIdx) : raw;
  const decPart = dotIdx >= 0 ? raw.slice(dotIdx) : "";
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + decPart;
}

export interface AmountEdit {
  /** Text to show in the field. */
  display: string;
  /** Caret position in `display`. */
  cursor: number;
  amount: number | null;
}

export function editAmount(text: string, cursor: number): AmountEdit {
  const keptBeforeCursor = text.slice(0, cursor).replace(/[^\d.]/g, "").length;

  const raw = text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
  const formatted = applyThousandSeparator(raw);

  let kept = 0;
  let nextCursor = formatted.length;
  for (let i = 0; i < formatted.length; i++) {
    if (/[\d.]/.test(formatted[i] ?? "")) kept++;
    if (kept === keptBeforeCursor) {
      nextCursor = i + 1;
      break;
    }
  }
  if (keptBeforeCursor === 0) nextCursor = 0;

  return { display: formatted, cursor: nextCursor, amount: parseAmount(raw) };
}

/* ── With a locale ────────────────────────────────────────────────────────── */

/**
 * Separators and precision for one locale + currency. Amounts are held as
 * canonical digit strings ("1234.5", "12.", ".5") so typing never goes
 * through floating point and long amounts keep every digit.
 */
export interface AmountFormat {
  decimal: string;
  group: string;
  fractionDigits: number;
  integer: Intl.NumberFormat;
}

export function resolveAmountFormat(
  locale: string,
  fractionDigits: number,
): AmountFormat {
  const integer = new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
    maximumFractionDigits: 0,
  });
  const parts = new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
    minimumFractionDigits: 1,
  }).formatToParts(1234567.5);
  return {
    decimal: parts.find((p) => p.type === "decimal")?.value ?? ".",
    group: parts.find((p) => p.type === "group")?.value ?? "",
    fractionDigits,
    integer,
  };
}

/** ISO 4217 minor units as reported by Intl, or 2 for codes Intl rejects. */
export function intlFractionDigits(currencyCode: string): number {
  try {
    return (
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
      }).resolvedOptions().maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

/** Full-width digits and marks (Japanese/Chinese IMEs) to ASCII. */
function normalizeChar(ch: string): string {
  const code = ch.charCodeAt(0);
  if (code >= 0xff10 && code <= 0xff19)
    return String.fromCharCode(code - 0xfee0);
  if (ch === "\uff0e") return ".";
  if (ch === "\uff0c") return ",";
  return ch;
}

function splitRaw(raw: string): {
  sign: string;
  int: string;
  frac: string | null;
} {
  const sign = raw.startsWith("-") ? "-" : "";
  const body = sign ? raw.slice(1) : raw;
  const dot = body.indexOf(".");
  return dot < 0
    ? { sign, int: body, frac: null }
    : { sign, int: body.slice(0, dot), frac: body.slice(dot + 1) };
}

/** Canonical digits to display text, grouped the locale's way. */
export function formatAmountRaw(raw: string, format: AmountFormat): string {
  const { sign, int, frac } = splitRaw(raw);
  const intText = int ? format.integer.format(BigInt(int)) : "";
  return sign + intText + (frac === null ? "" : format.decimal + frac);
}

export function rawToAmount(raw: string): number | null {
  if (!/\d/.test(raw)) return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

/** A number as canonical digits, rounded to the currency's precision; whole amounts drop ".00". */
export function amountToRaw(amount: number, fractionDigits: number): string {
  const text = new Intl.NumberFormat("en-US", {
    useGrouping: false,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
  return /\.0+$/.test(text) ? text.replace(/\.0+$/, "") : text;
}

/** Settles in-progress text on blur: "12." → "12", ".5" → "0.50", "12.00" → "12". */
export function finalizeRaw(raw: string, fractionDigits: number): string {
  const { sign, int, frac } = splitRaw(raw);
  if (!int && !frac) return "";
  const whole = int || "0";
  if (frac === null || /^0*$/.test(frac)) return sign + whole;
  return `${sign}${whole}.${frac.padEnd(fractionDigits, "0")}`;
}

/** Rounds half up to `fractionDigits`, on the digits rather than a float. */
function roundDigits(
  sign: string,
  int: string,
  frac: string,
  fractionDigits: number,
): string {
  const kept = frac.slice(0, fractionDigits);
  let n = BigInt(int + kept || "0");
  if ((frac[fractionDigits] ?? "0") >= "5") n += 1n;
  const digits = n.toString().padStart(fractionDigits + 1, "0");
  const whole = digits.slice(0, digits.length - fractionDigits);
  return fractionDigits === 0
    ? sign + whole
    : `${sign}${whole}.${digits.slice(digits.length - fractionDigits)}`;
}

/** Rounds to the precision of a newly selected currency. */
export function roundRaw(raw: string, fractionDigits: number): string {
  const { sign, int, frac } = splitRaw(raw);
  if (frac === null || frac.length <= fractionDigits) return raw;
  return roundDigits(sign, int, frac, fractionDigits);
}

export interface LocaleAmountEdit {
  /** Canonical digits, e.g. "1234.5". */
  raw: string;
  display: string;
  cursor: number;
}

/**
 * Applies one edit of the field's text. `inputType` and `previousRaw` let a
 * Backspace or Delete that only removed a group separator remove the digit
 * beside it instead.
 */
export function editLocaleAmount(
  text: string,
  cursor: number,
  format: AmountFormat,
  inputType?: string,
  previousRaw?: string,
): LocaleAmountEdit {
  let int = "";
  let frac = "";
  let hasMark = false;
  let before = 0;

  // A typed decimal mark stays in the text even for a currency without
  // decimals ("1,250,000." until the field is left), so digits typed after it
  // are dropped as cents that cannot exist instead of joining the whole
  // number: "1250000.5" in IDR must never become 12,500,005. There it is only
  // taken at the end of the number (or kept where it already was); typed in
  // the middle it is ignored, so it never cuts off digits already there.
  const lastDigit = Math.max(
    ...[...text].map((c, i) => (isDigit(normalizeChar(c)) ? i : -1)),
  );
  const markBefore = previousRaw?.includes(".") ?? false;
  for (let i = 0; i < text.length; i++) {
    const ch = normalizeChar(text[i] ?? "");
    let kept = false;
    if (isDigit(ch)) {
      if (!hasMark) {
        int += ch;
        kept = true;
      } else if (frac.length < format.fractionDigits) {
        frac += ch;
        kept = true;
      }
    } else if (
      !hasMark &&
      ch === format.decimal &&
      (format.fractionDigits > 0 || markBefore || i > lastDigit)
    ) {
      hasMark = true;
      kept = true;
    }
    if (kept && i < cursor) before++;
  }

  let raw = int + (hasMark ? `.${frac}` : "");
  if (raw === previousRaw) {
    if (inputType === "deleteContentBackward" && before > 0) {
      raw = raw.slice(0, before - 1) + raw.slice(before);
      before--;
    } else if (inputType === "deleteContentForward" && before < raw.length) {
      raw = raw.slice(0, before) + raw.slice(before + 1);
    }
  }

  const zeros = /^0+(?=\d)/.exec(raw)?.[0].length ?? 0;
  raw = raw.slice(zeros);
  before = Math.max(0, before - zeros);

  const display = formatAmountRaw(raw, format);
  let next = 0;
  for (let i = 0, seen = 0; i < display.length && seen < before; i++) {
    const ch = display[i] ?? "";
    if (isDigit(ch) || ch === format.decimal) seen++;
    next = i + 1;
  }
  return { raw, display, cursor: next };
}

/**
 * Reads pasted text such as "Rp 15.000", "IDR 15.000,50" or "$1,250.75".
 * With both "." and ",", the last is the decimal. With one kind: the locale's
 * decimal mark, once, is the decimal unless exactly three digits follow it in a
 * currency without decimals; any other mark groups when exactly three digits
 * follow its last use, else that last one is the decimal. Extra decimals round.
 * Returns canonical digits, or null when the text has no digits.
 */
export function parsePastedAmount(
  text: string,
  format: AmountFormat,
): string | null {
  let cleaned = "";
  let afterLetter = false;
  for (const c of text) {
    const ch = normalizeChar(c);
    const mark = ch === "." || ch === "," || ch === format.decimal;
    const endsAbbreviation = mark && afterLetter;
    if (
      !endsAbbreviation &&
      (isDigit(ch) || mark || ch === format.group || /[\s'\u2019]/.test(ch))
    ) {
      cleaned += ch;
    }
    afterLetter = /\p{L}/u.test(ch) || (afterLetter && mark);
  }

  const first = cleaned.search(/\d/);
  if (first < 0) return null;
  const last = cleaned.length - 1 - [...cleaned].reverse().findIndex(isDigit);
  const lead = cleaned[first - 1];
  const start =
    lead !== undefined &&
    (lead === "." || lead === "," || lead === format.decimal)
      ? first - 1
      : first;
  const number = cleaned.slice(start, last + 1);

  const marks: number[] = [];
  for (let i = 0; i < number.length; i++) {
    const ch = number[i];
    if (ch === "." || ch === "," || ch === format.decimal) marks.push(i);
  }
  let decimalAt = marks.at(-1) ?? -1;
  if (decimalAt >= 0) {
    const mark = number[decimalAt];
    const threeAfter = number.length - decimalAt - 1 === 3;
    const mixed = marks.some((i) => number[i] !== mark);
    const ownDecimal = mark === format.decimal && marks.length === 1;
    const grouping = ownDecimal
      ? format.fractionDigits === 0 && threeAfter
      : threeAfter;
    if (!mixed && grouping) decimalAt = -1;
  }

  const int = (decimalAt < 0 ? number : number.slice(0, decimalAt))
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "");
  const frac =
    decimalAt < 0 ? "" : number.slice(decimalAt + 1).replace(/\D/g, "");
  if (frac.length > format.fractionDigits) {
    return roundDigits("", int, frac, format.fractionDigits);
  }
  return frac ? `${int}.${frac}` : int;
}
