---
"@almach/ui": patch
---

`Input.Currency` with `locale` or `fractionDigits`: in a currency without decimals (IDR, JPY), a decimal mark typed at the end of the amount now stays visible until the field is left, and digits typed after it are dropped. Before, the mark was ignored and those digits joined the whole number, so "1,250,000.5" in IDR became 12,500,005. A mark typed in the middle of the number is still ignored.
