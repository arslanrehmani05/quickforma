"""Codemod: visible text in tool components that still carries LaTeX delimiters, such as ($V = IR$) or Mean ($\\mu$),
is rewritten with readable Unicode (V = IR, Mean (μ)). No math renderer exists on the site, so the delimiters were shown to visitors as typed.
Only $...$ segments that start with a letter or a backslash and contain no quote, backtick, semicolon or dollar sign are converted;
template-literal expressions (${...}) are never touched. Segments containing JSX expressions in braces only lose their dollar signs.
Usage: python3 tex-to-unicode.py files... [--write]   (prints every conversion)"""
import re, sys

SYM = {
    'times': '×', 'cdot': '·', 'pi': 'π', 'theta': 'θ', 'mu': 'μ', 'sigma': 'σ', 'lambda': 'λ', 'Delta': 'Δ', 'delta': 'δ',
    'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'rho': 'ρ', 'omega': 'ω', 'epsilon': 'ε', 'phi': 'φ', 'tau': 'τ', 'eta': 'η', 'nu': 'ν',
    'ge': '≥', 'le': '≤', 'geq': '≥', 'leq': '≤', 'neq': '≠', 'cap': '∩', 'cup': '∪', 'infty': '∞', 'pm': '±', 'approx': '≈',
    'rightarrow': '→', 'to': '→', 'degree': '°', 'circ': '°', 'Omega': 'Ω', 'Sigma': 'Σ', 'sum': 'Σ', 'sqrt': '√',
    'log': 'log', 'ln': 'ln', 'sin': 'sin', 'cos': 'cos', 'tan': 'tan', 'lim': 'lim', 'text': '', 'mathrm': '', 'mathbf': '',
}
SUP = dict(zip('0123456789+-=()abcdefghijklmnoprstuvwxyz', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ'))
SUB = dict(zip('0123456789+-=()aehijklmnoprstuvx', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ'))


def script(body, table, mark):
    if all(c in table for c in body):
        return ''.join(table[c] for c in body)
    return mark + body if len(body) == 1 else mark + '(' + body + ')'


def convert(inner):
    parts = re.split(r'((?<![A-Za-z^_}])\{[A-Za-z_][\w.]*\})', inner)  # JSX value expressions stay exactly as written
    if len(parts) > 1:
        return ''.join(p if p.startswith('{') and p.endswith('}') and re.fullmatch(r'\{[A-Za-z_][\w.]*\}', p) else convert(p) for p in parts)
    s = inner.replace('\\\\%', '%').replace('\\%', '%')  # escaped percent sign
    STRUCT = {'text', 'mathrm', 'mathbf', 'textbf', 'operatorname', 'frac', 'hat', 'bar', 'vec', 'sqrt'}
    s = re.sub(r'\\{1,2}([A-Za-z]+)', lambda m: (SYM[m.group(1)] if m.group(1) in SYM and m.group(1) not in STRUCT else m.group(0)), s)
    # structured commands: \text{X} -> X, \frac{A}{B} -> A/B, \hat{y} -> ŷ, \bar{x} -> x̄, \sqrt{x} -> √x
    s = re.sub(r'\\{1,2}(?:text|mathrm|mathbf|textbf|operatorname)\{([^{}]*)\}', r'\1', s)
    s = re.sub(r'\\{1,2}frac\{([^{}]*)\}\{([^{}]*)\}', lambda m: (m.group(1) if re.fullmatch(r'[\w.]+', m.group(1)) else '(' + m.group(1) + ')') + '/' + (m.group(2) if re.fullmatch(r'[\w.]+', m.group(2)) else '(' + m.group(2) + ')'), s)
    s = re.sub(r'\\{1,2}vec\{([A-Za-z])\}', lambda m: m.group(1) + '\u20d7', s)
    s = s.replace('_{1/2}', '½')  # half-life subscript
    s = re.sub(r'\\{1,2}hat\{([A-Za-z])\}', lambda m: m.group(1) + '\u0302', s)
    s = re.sub(r'\\{1,2}bar\{([A-Za-z])\}', lambda m: m.group(1) + '\u0304', s)
    s = re.sub(r'\\{1,2}sqrt\{([^{}]*)\}', lambda m: '√' + (m.group(1) if re.fullmatch(r'[\w.]+', m.group(1)) else '(' + m.group(1) + ')'), s)
    # any command that is still a command: drop the backslash and keep the name
    s = re.sub(r'\\{1,2}([A-Za-z]+)', lambda m: m.group(1), s)
    # ^{...} ^x  and _{...} _x
    s = re.sub(r'\^\{([^{}]*)\}', lambda m: script(m.group(1), SUP, '^'), s)
    s = re.sub(r'\^([A-Za-z0-9+\-])', lambda m: script(m.group(1), SUP, '^'), s)
    s = re.sub(r'_\{([^{}]*)\}', lambda m: script(m.group(1), SUB, '_'), s)
    s = re.sub(r'_([A-Za-z0-9])', lambda m: script(m.group(1), SUB, '_'), s)
    s = s.replace('\\,', ' ').replace('\\ ', ' ')
    s = re.sub(r'(?<=[A-Za-z0-9)])\s+(?=[πλθσμρωφτηναβγδΩ])', '', s)   # f λ -> fλ, 2 π -> 2π
    s = re.sub(r'(?<=π)\s+(?=[A-Za-z0-9(])', '', s)                      # π r -> πr
    s = re.sub(r'\s{2,}', ' ', s)
    return s


PAT = re.compile(r'(?<![\\$])\$(?=[A-Za-z\\])([^$\n"`;]{1,160}?)\$')


def process(line):
    out = []
    pos = 0
    protected = line.replace('${', '\x00{')  # template-literal expressions are untouched
    for m in PAT.finditer(protected):
        inner = m.group(1)
        if '\x00' in inner:
            continue
        new = convert(inner)
        out.append((m.start(), m.end(), new))
    if not out:
        return line, []
    res = []
    last = 0
    for s, e, new in out:
        res.append(protected[last:s]); res.append(new); last = e
    res.append(protected[last:])
    return ''.join(res).replace('\x00{', '${'), [(protected[s:e].replace('\x00{', '${'), new) for s, e, new in out]


def main():
    write = '--write' in sys.argv
    files = [a for a in sys.argv[1:] if not a.startswith('--')]
    total = 0
    for f in files:
        lines = open(f, encoding='utf8').read().split('\n')
        changed = False
        for i, l in enumerate(lines):
            new, conv = process(l)
            if conv:
                changed = True; total += len(conv); lines[i] = new
                for a, b in conv: print(f'{f.split("/")[-1]}:{i+1}  {a}  ->  {b}')
        if write and changed:
            open(f, 'w', encoding='utf8').write('\n'.join(lines))
    print(f'{"converted" if write else "would convert"} {total} segments')


main()
