import React, { useState } from "react";
import { Binary } from "lucide-react";
import { ToolHeader } from "../ui/ToolHeader";
import { ResultCard } from "../ui/ResultCard";
import { ResetButton } from "../common/ResetButton";
import { CopyButton } from "../common/CopyButton";

type Base = 2 | 8 | 10 | 16;

const BASES: { base: Base; label: string; prefix: string; digits: RegExp; example: string }[] = [
  { base: 10, label: "Decimal (Base 10)", prefix: "", digits: /^[0-9]+$/, example: "255" },
  { base: 16, label: "Hexadecimal (Base 16)", prefix: "0x", digits: /^[0-9a-f]+$/i, example: "FF" },
  { base: 2, label: "Binary (Base 2)", prefix: "0b", digits: /^[01]+$/, example: "11111111" },
  { base: 8, label: "Octal (Base 8)", prefix: "0o", digits: /^[0-7]+$/, example: "377" },
];

/** Parses a non-negative integer of any length in the given base. Accepts 0x / 0b / 0o prefixes, spaces and underscores. */
export const parseInBase = (raw: string, base: Base): bigint | null => {
  let s = raw.trim().replace(/[\s_]/g, "");
  const spec = BASES.find((b) => b.base === base)!;
  if (spec.prefix && s.toLowerCase().startsWith(spec.prefix)) s = s.slice(2);
  if (!s || !spec.digits.test(s)) return null;
  let n = 0n;
  const b = BigInt(base);
  for (const ch of s.toLowerCase()) n = n * b + BigInt(parseInt(ch, 16));
  return n;
};

const groupBits = (bin: string) => {
  const padded = bin.padStart(Math.ceil(bin.length / 4) * 4, "0");
  return padded.replace(/(.{4})(?=.)/g, "$1 ");
};

export const BaseConverter: React.FC = () => {
  const [inputBase, setInputBase] = useState<Base>(10);
  const [raw, setRaw] = useState<string>("255");

  const value = parseInBase(raw, inputBase);
  const spec = BASES.find((b) => b.base === inputBase)!;

  const outputs = value === null ? [] : [
    { label: "Decimal (Base 10)", text: value.toString(10) },
    { label: "Hexadecimal (Base 16)", text: value.toString(16).toUpperCase(), shown: "0x" + value.toString(16).toUpperCase() },
    { label: "Binary (Base 2)", text: value.toString(2), shown: groupBits(value.toString(2)) },
    { label: "Octal (Base 8)", text: value.toString(8) },
  ];
  const bitLength = value === null ? 0 : value === 0n ? 1 : value.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);

  const reset = () => { setInputBase(10); setRaw("255"); };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <ToolHeader
            icon={Binary}
            title="Binary, Octal, Decimal & Hexadecimal Converter"
            description="Enter a whole number in any base and see it in binary, octal, decimal and hex, with no size limit."
          />
          <ResetButton onReset={reset} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div>
              <label htmlFor="base-converter-from" className="block text-xs font-semibold text-slate-700 mb-1">Input base</label>
              <select
                id="base-converter-from"
                value={inputBase}
                onChange={(e) => setInputBase(Number(e.target.value) as Base)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800"
              >
                {BASES.map((b) => <option key={b.base} value={b.base}>{b.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="base-converter-value" className="block text-xs font-semibold text-slate-700 mb-1">Number to convert</label>
              <input
                id="base-converter-value"
                type="text"
                inputMode={inputBase === 10 ? "numeric" : "text"}
                spellCheck={false}
                autoComplete="off"
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                placeholder={`e.g. ${spec.example}`}
                className="w-full font-mono text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800"
                aria-invalid={value === null}
              />
              {value === null ? (
                <p className="text-xs text-rose-600 mt-1">
                  {raw.trim() === ""
                    ? "Enter a whole number to convert."
                    : `That is not a valid ${spec.label.toLowerCase()} number. Allowed digits: ${inputBase === 16 ? "0-9 and A-F" : inputBase === 2 ? "0 and 1" : inputBase === 8 ? "0-7" : "0-9"}${spec.prefix ? `, with an optional ${spec.prefix} prefix` : ""}.`}
                </p>
              ) : (
                <p className="text-xs text-slate-500 mt-1">Spaces and underscores are ignored, so 1111_0000 and FF FF both work.</p>
              )}
            </div>
            {value !== null && (
              <p className="text-xs text-slate-600">
                {bitLength.toLocaleString("en-US")} bit{bitLength === 1 ? "" : "s"} ({byteLength.toLocaleString("en-US")} byte{byteLength === 1 ? "" : "s"}) needed to store this value unsigned.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <ResultCard variant="dark" title="Multi-Base Conversions">
              <div className="space-y-3 font-mono">
                {value === null ? (
                  <p className="text-sm text-slate-300 font-sans">Results appear here once the input is a valid number.</p>
                ) : outputs.map((o) => (
                  <div key={o.label} className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400 block font-sans">{o.label}</span>
                      <CopyButton textToCopy={o.text} variant="ghost" />
                    </div>
                    <span className="text-base font-bold text-white break-all">{o.shown ?? o.text}</span>
                  </div>
                ))}
              </div>
            </ResultCard>
          </div>
        </div>
      </div>
    </div>
  );
};
