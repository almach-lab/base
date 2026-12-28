import { describe, expect, test } from "bun:test";
import {
  amountToRaw,
  type AmountFormat,
  editAmount,
  editLocaleAmount,
  finalizeRaw,
  formatAmount,
  formatAmountRaw,
  intlFractionDigits,
  parseAmount,
  parsePastedAmount,
  rawToAmount,
  resolveAmountFormat,
  roundRaw,
} from "./_currency-amount.js";
import { CURRENCIES } from "./currency-input.js";

function digitsOf(code: string): number {
  const def = CURRENCIES.find((c) => c.code === code);
  return def?.fractionDigits ?? intlFractionDigits(code);
}

function format(locale: string, code: string): AmountFormat {
  return resolveAmountFormat(locale, digitsOf(code));
}

interface FieldState {
  raw: string;
  display: string;
  cursor: number;
}

function field(f: AmountFormat, raw = "", cursor?: number): FieldState {
  const display = formatAmountRaw(raw, f);
  return { raw, display, cursor: cursor ?? display.length };
}

function type(f: AmountFormat, keys: string, from = field(f)): FieldState {
  let state = from;
  for (const key of keys) {
    const text =
      state.display.slice(0, state.cursor) +
      key +
      state.display.slice(state.cursor);
    state = editLocaleAmount(
      text,
      state.cursor + 1,
      f,
      "insertText",
      state.raw,
    );
  }
  return state;
}

function backspace(f: AmountFormat, from: FieldState): FieldState {
  const text =
    from.display.slice(0, from.cursor - 1) + from.display.slice(from.cursor);
  return editLocaleAmount(
    text,
    from.cursor - 1,
    f,
    "deleteContentBackward",
    from.raw,
  );
}

function del(f: AmountFormat, from: FieldState): FieldState {
  const text =
    from.display.slice(0, from.cursor) + from.display.slice(from.cursor + 1);
  return editLocaleAmount(
    text,
    from.cursor,
    f,
    "deleteContentForward",
    from.raw,
  );
}

/** Display with "|" at the caret. */
function shown(state: FieldState): string {
  return `${state.display.slice(0, state.cursor)}|${state.display.slice(state.cursor)}`;
}

describe("currency digits", () => {
  test("IDR and JPY have none, USD and EUR two", () => {
    expect(digitsOf("IDR")).toBe(0);
    expect(digitsOf("JPY")).toBe(0);
    expect(digitsOf("USD")).toBe(2);
    expect(digitsOf("EUR")).toBe(2);
  });

  test("codes Intl rejects fall back to two", () => {
    expect(intlFractionDigits("not-a-code")).toBe(2);
  });
});

describe("separators", () => {
  test.each([
    ["id-ID", ",", "."],
    ["en-US", ".", ","],
    ["ja-JP", ".", ","],
  ])("%s", (locale, decimal, group) => {
    const f = resolveAmountFormat(locale, 2);
    expect(f.decimal).toBe(decimal);
    expect(f.group).toBe(group);
  });
});

describe("typing digit by digit", () => {
  test("id-ID IDR groups with dots", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, "1"))).toBe("1|");
    expect(shown(type(f, "1500"))).toBe("1.500|");
    expect(shown(type(f, "1117608440"))).toBe("1.117.608.440|");
    expect(rawToAmount(type(f, "1117608440").raw)).toBe(1117608440);
  });

  test("id-ID IDR: typing the dot by hand is the same as not typing it", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, "15.000"))).toBe("15.000|");
    expect(rawToAmount(type(f, "15.000").raw)).toBe(15000);
  });

  test("id-ID IDR: digits after a typed decimal comma are dropped, never added to the whole", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, "15,"))).toBe("15,|");
    expect(rawToAmount(type(f, "15,").raw)).toBe(15);
    expect(shown(type(f, "1.250.000,5"))).toBe("1.250.000,|");
    expect(rawToAmount(type(f, "1.250.000,5").raw)).toBe(1250000);
    expect(finalizeRaw(type(f, "1.250.000,5").raw, 0)).toBe("1250000");
  });

  test("id-ID USD takes a comma as the decimal", () => {
    const f = format("id-ID", "USD");
    expect(shown(type(f, "12,"))).toBe("12,|");
    expect(shown(type(f, "12,5"))).toBe("12,5|");
    expect(rawToAmount(type(f, "12,5").raw)).toBe(12.5);
    expect(shown(type(f, "1250,75"))).toBe("1.250,75|");
    expect(rawToAmount(type(f, "1250,75").raw)).toBe(1250.75);
  });

  test("id-ID EUR: a third decimal is ignored", () => {
    const f = format("id-ID", "EUR");
    expect(shown(type(f, "1,500"))).toBe("1,50|");
    expect(rawToAmount(type(f, "1,500").raw)).toBe(1.5);
  });

  test("en-US USD", () => {
    const f = format("en-US", "USD");
    expect(shown(type(f, "1250.75"))).toBe("1,250.75|");
    expect(shown(type(f, "1,250.75"))).toBe("1,250.75|");
    expect(rawToAmount(type(f, "1.500").raw)).toBe(1.5);
    expect(shown(type(f, "1.500"))).toBe("1.50|");
    expect(shown(type(f, "1.2.3"))).toBe("1.23|");
  });

  test("en-US IDR: digits after a typed decimal point are dropped, never added to the whole", () => {
    const f = format("en-US", "IDR");
    expect(shown(type(f, "15000.5"))).toBe("15,000.|");
    expect(rawToAmount(type(f, "15000.5").raw)).toBe(15000);
    expect(rawToAmount(type(f, "1,250,000.5").raw)).toBe(1250000);
    expect(finalizeRaw(type(f, "1,250,000.5").raw, 0)).toBe("1250000");
  });

  test("ja-JP JPY, including full-width digits from an IME", () => {
    const f = format("ja-JP", "JPY");
    expect(shown(type(f, "1234567"))).toBe("1,234,567|");
    expect(shown(type(f, "１２３４"))).toBe("1,234|");
    expect(shown(type(f, "12.5"))).toBe("12.|");
    expect(rawToAmount(type(f, "12.5").raw)).toBe(12);
  });

  test("ja-JP EUR", () => {
    const f = format("ja-JP", "EUR");
    expect(shown(type(f, "1234.5"))).toBe("1,234.5|");
  });

  test("leading zeros collapse; a leading decimal is kept", () => {
    const f = format("en-US", "USD");
    expect(shown(type(f, "007"))).toBe("7|");
    expect(shown(type(f, "0.5"))).toBe("0.5|");
    expect(shown(type(f, ".5"))).toBe(".5|");
    expect(rawToAmount(type(f, ".5").raw)).toBe(0.5);
  });

  test("only the locale's decimal mark starts decimals", () => {
    expect(shown(type(format("id-ID", "USD"), "12.5"))).toBe("125|");
    expect(shown(type(format("en-US", "USD"), "12,5"))).toBe("125|");
    expect(shown(type(format("fr-FR", "EUR"), "12.5"))).toBe("125|");
    expect(shown(type(format("fr-FR", "EUR"), "12,5"))).toBe("12,5|");
  });

  test("letters and a minus sign are ignored", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, "-1a2b3"))).toBe("123|");
  });
});

describe("caret", () => {
  test("stays after the typed digit when a separator appears before it", () => {
    const f = format("id-ID", "IDR");
    const at = field(f, "1234", 1);
    expect(shown(at)).toBe("1|.234");
    expect(shown(type(f, "5", at))).toBe("15|.234");
  });

  test("typed right after a separator", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, "9", field(f, "1234", 2)))).toBe("19|.234");
  });

  test("an ignored key leaves the caret in place", () => {
    const f = format("id-ID", "IDR");
    expect(shown(type(f, ".", field(f, "1234", 3)))).toBe("1.2|34");
    expect(shown(type(f, ",", field(f, "1234", 3)))).toBe("1.2|34");
  });

  test("a separator disappearing keeps the caret on its digit", () => {
    const f = format("en-US", "USD");
    const s = backspace(f, field(f, "1234", 3));
    expect(shown(s)).toBe("1|34");
    expect(s.raw).toBe("134");
  });

  test("decimal typed in the middle", () => {
    const f = format("en-US", "USD");
    expect(shown(type(f, ".", field(f, "12345", 4)))).toBe("123.|45");
  });
});

describe("deleting", () => {
  test("backspace digit by digit", () => {
    const f = format("id-ID", "IDR");
    let s = field(f, "1500000");
    const seen: string[] = [];
    while (s.display) {
      s = backspace(f, s);
      seen.push(shown(s));
    }
    expect(seen).toEqual([
      "150.000|",
      "15.000|",
      "1.500|",
      "150|",
      "15|",
      "1|",
      "|",
    ]);
    expect(rawToAmount(s.raw)).toBeNull();
  });

  test("backspace over a group separator deletes the digit before it", () => {
    const f = format("id-ID", "IDR");
    const s = backspace(f, field(f, "15000", 3));
    expect(shown(s)).toBe("1|.000");
    expect(s.raw).toBe("1000");
  });

  test("delete over a group separator deletes the digit after it", () => {
    const f = format("id-ID", "IDR");
    const s = del(f, field(f, "15000", 2));
    expect(shown(s)).toBe("1.5|00");
    expect(s.raw).toBe("1500");
  });

  test("deleting the decimal separator joins the parts", () => {
    const f = format("id-ID", "EUR");
    const s = backspace(f, field(f, "12.5", 3));
    expect(shown(s)).toBe("12|5");
    expect(rawToAmount(s.raw)).toBe(125);
  });

  test("deleting the leading digit collapses zeros", () => {
    const f = format("en-US", "USD");
    const s = backspace(f, field(f, "1000", 1));
    expect(shown(s)).toBe("|0");
    expect(rawToAmount(s.raw)).toBe(0);
  });
});

describe("paste", () => {
  test.each([
    ["id-ID", "IDR", "Rp 15.000", "15000"],
    ["id-ID", "IDR", "Rp.15.000", "15000"],
    ["id-ID", "IDR", "Rp 1.117.608.440", "1117608440"],
    ["id-ID", "IDR", "IDR 15.000,50", "15001"],
    ["id-ID", "IDR", "IDR 15.000,49", "15000"],
    ["id-ID", "IDR", "Rp 15.000,-", "15000"],
    ["id-ID", "USD", "IDR 15.000,50", "15000.50"],
    ["id-ID", "USD", "$1,250.75", "1250.75"],
    ["id-ID", "EUR", "12,5", "12.5"],
    ["id-ID", "EUR", "1.234,56 €", "1234.56"],
    ["en-US", "USD", "$1,250.75", "1250.75"],
    ["en-US", "USD", "USD 1,250.75", "1250.75"],
    ["en-US", "USD", "Rp 15.000,50", "15000.50"],
    ["en-US", "USD", "1.234.567", "1234567"],
    ["en-US", "USD", "1 250.75", "1250.75"],
    ["en-US", "USD", "$.50", ".50"],
    ["en-US", "IDR", "IDR 15,000", "15000"],
    ["ja-JP", "JPY", "￥1,235", "1235"],
    ["ja-JP", "JPY", "１，２３５円", "1235"],
    ["ja-JP", "USD", "$1,250.75", "1250.75"],
    ["en-US", "EUR", "1.234,56 €", "1234.56"],
  ])("%s %s: %p → %p", (locale, code, text, raw) => {
    expect(parsePastedAmount(text, format(locale, code))).toBe(raw);
  });

  test("text without digits is ignored", () => {
    expect(parsePastedAmount("Rp", format("id-ID", "IDR"))).toBeNull();
  });

  test("with both marks the last one is the decimal", () => {
    expect(parsePastedAmount("1.2.3,4,5", format("id-ID", "EUR"))).toBe(
      "1234.5",
    );
    expect(parsePastedAmount("1,2,3.4.5", format("en-US", "USD"))).toBe(
      "1234.5",
    );
  });

  test("extra decimals round half up", () => {
    expect(parsePastedAmount("$1,250.759", format("en-US", "USD"))).toBe(
      "1250.76",
    );
    expect(parsePastedAmount("$1,250.754", format("en-US", "USD"))).toBe(
      "1250.75",
    );
    expect(parsePastedAmount("0,999", format("id-ID", "USD"))).toBe("1.00");
    expect(parsePastedAmount("15.000,99", format("id-ID", "IDR"))).toBe(
      "15001",
    );
  });

  test("a mark the locale does not use groups only before three digits", () => {
    const f = format("fr-FR", "EUR");
    expect(parsePastedAmount("1.500", f)).toBe("1500");
    expect(parsePastedAmount("12.5", f)).toBe("12.5");
    expect(parsePastedAmount("1 500,25 €", f)).toBe("1500.25");
  });
});

describe("ambiguity: input that only makes sense the other way", () => {
  test('"1.500" follows the locale when the locale can read it', () => {
    expect(parsePastedAmount("1.500", format("id-ID", "IDR"))).toBe("1500");
    expect(parsePastedAmount("1.500", format("id-ID", "USD"))).toBe("1500");
    expect(parsePastedAmount("1.500", format("en-US", "USD"))).toBe("1.50");
    expect(parsePastedAmount("1,500", format("id-ID", "USD"))).toBe("1.50");
  });

  test('"1,500" for a currency without decimals is read as grouping', () => {
    expect(parsePastedAmount("1,500", format("id-ID", "IDR"))).toBe("1500");
    expect(parsePastedAmount("1.500", format("en-US", "JPY"))).toBe("1500");
  });

  test("typed digit by digit, a decimal mark in a currency without decimals ends the amount, visibly", () => {
    // Typing cannot tell "1,500" (grouping) from "1,5" (a decimal) until later
    // keys arrive; it keeps what is certain and shows the mark, never scales.
    const s = type(format("id-ID", "IDR"), "1,500");
    expect(shown(s)).toBe("1,|");
    expect(rawToAmount(s.raw)).toBe(1);
  });

  test("groups not of three digits are read as a decimal, not scaled", () => {
    expect(parsePastedAmount("12.5", format("id-ID", "USD"))).toBe("12.5");
    expect(parsePastedAmount("12.5", format("id-ID", "IDR"))).toBe("13");
    expect(parsePastedAmount("1,5", format("en-US", "USD"))).toBe("1.5");
  });

  test("no reading multiplies or divides by 1000", () => {
    const cases: Array<[string, string, string, number]> = [
      ["id-ID", "IDR", "1,500", 1500],
      ["id-ID", "IDR", "1.500", 1500],
      ["en-US", "IDR", "1,500", 1500],
      ["en-US", "IDR", "1.500", 1500],
      ["id-ID", "USD", "1.500,00", 1500],
      ["en-US", "USD", "1,500.00", 1500],
      ["ja-JP", "JPY", "1,500", 1500],
      ["ja-JP", "JPY", "1.500", 1500],
    ];
    for (const [locale, code, text, amount] of cases) {
      const raw = parsePastedAmount(text, format(locale, code));
      expect(raw === null ? null : rawToAmount(raw)).toBe(amount);
    }
  });
});

describe("display", () => {
  test("amounts from outside are rounded to the currency and whole ones drop .00", () => {
    expect(amountToRaw(1250.75, 2)).toBe("1250.75");
    expect(amountToRaw(1250, 2)).toBe("1250");
    expect(amountToRaw(12.5, 2)).toBe("12.50");
    expect(amountToRaw(15000.4, 0)).toBe("15000");
    expect(amountToRaw(1e21, 0)).toBe("1000000000000000000000");
  });

  test.each([
    ["id-ID", "IDR", 1117608440, "1.117.608.440"],
    ["id-ID", "USD", 1250.75, "1.250,75"],
    ["id-ID", "USD", 12.5, "12,50"],
    ["en-US", "USD", 1250.75, "1,250.75"],
    ["en-US", "IDR", 15000, "15,000"],
    ["ja-JP", "JPY", 1234567, "1,234,567"],
    ["ja-JP", "EUR", 1234.5, "1,234.50"],
    ["id-ID", "USD", -12.5, "-12,50"],
  ])("%s %s %p → %p", (locale, code, amount, text) => {
    const f = format(locale, code);
    expect(formatAmountRaw(amountToRaw(amount, f.fractionDigits), f)).toBe(
      text,
    );
  });

  test("blur settles in-progress text", () => {
    expect(finalizeRaw("12.", 2)).toBe("12");
    expect(finalizeRaw(".5", 2)).toBe("0.50");
    expect(finalizeRaw("12.5", 2)).toBe("12.50");
    expect(finalizeRaw("12.00", 2)).toBe("12");
    expect(finalizeRaw("", 2)).toBe("");
    expect(finalizeRaw("0", 0)).toBe("0");
  });

  test("switching to a currency with fewer decimals rounds", () => {
    expect(roundRaw("12.57", 0)).toBe("13");
    expect(roundRaw("12.4", 0)).toBe("12");
    expect(roundRaw("12.57", 2)).toBe("12.57");
    expect(roundRaw("12", 0)).toBe("12");
    expect(roundRaw("12.", 0)).toBe("12.");
    expect(roundRaw("-12.5", 0)).toBe("-13");
    expect(roundRaw("0.995", 2)).toBe("1.00");
  });
});

describe("long amounts", () => {
  test("every typed digit is kept on screen", () => {
    const f = format("id-ID", "IDR");
    const s = type(f, "12345678901234567890");
    expect(s.display).toBe("12.345.678.901.234.567.890");
    expect(s.raw).toBe("12345678901234567890");
    expect(rawToAmount(s.raw)).toBe(12345678901234567000);
  });
});

/** Today's typing logic, copied verbatim from before `locale` existed. */
function oracleEdit(text: string, cursor: number) {
  const keptBeforeCursor = text.slice(0, cursor).replace(/[^\d.]/g, "").length;
  const raw = text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
  const formatted = raw
    ? (() => {
        const dotIdx = raw.indexOf(".");
        const intPart = dotIdx >= 0 ? raw.slice(0, dotIdx) : raw;
        const decPart = dotIdx >= 0 ? raw.slice(dotIdx) : "";
        return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + decPart;
      })()
    : "";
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
  const str = raw.trim().replace(/,/g, "");
  const n = str ? parseFloat(str) : Number.NaN;
  return {
    display: formatted,
    cursor: nextCursor,
    amount: Number.isNaN(n) ? null : n,
  };
}

describe("without a locale (unchanged)", () => {
  test("typing matches the previous implementation", () => {
    const alphabet = "0123456789.,-a ";
    let seed = 7;
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed;
    };
    for (let run = 0; run < 5000; run++) {
      let text = "";
      const length = next() % 14;
      for (let i = 0; i < length; i++)
        text += alphabet[next() % alphabet.length];
      const cursor = next() % (text.length + 1);
      expect(editAmount(text, cursor)).toEqual(oracleEdit(text, cursor));
    }
  });

  test("known results", () => {
    expect(editAmount("15.000", 6)).toEqual({
      display: "15.000",
      cursor: 6,
      amount: 15,
    });
    expect(editAmount("12,5", 4)).toEqual({
      display: "125",
      cursor: 3,
      amount: 125,
    });
    expect(editAmount("1234567.891", 11)).toEqual({
      display: "1,234,567.891",
      cursor: 13,
      amount: 1234567.891,
    });
    expect(editAmount("-12", 3)).toEqual({
      display: "12",
      cursor: 2,
      amount: 12,
    });
    expect(parseAmount("1,234.5")).toBe(1234.5);
    expect(parseAmount("")).toBeNull();
    expect(formatAmount(1234.567)).toBe("1,234.57");
    expect(formatAmount(15000)).toBe("15,000");
  });
});
