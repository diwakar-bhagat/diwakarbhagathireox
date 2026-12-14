"""Draws the README's animated pictures. Run: python3 .github/readme/build.py
GitHub runs no scripts in an image, so all motion is CSS inside the SVG. The coin is the letter from
web/components/site/Logo.tsx cut out of stacked discs; the terminal text is real output of web/public/hireox.mjs."""
import math, re
from html import escape
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
STROKES = re.findall(r'"(M[^"]+)"', (ROOT / "web/components/site/Logo.tsx").read_text())
PROJECTS = re.findall(r'name: "([^"]+)", batch: "([^"]+)"', (ROOT / "web/lib/proof/projects.ts").read_text())
SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "'SF Mono',ui-monospace,Menlo,Consolas,monospace"
STILL = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}"


def coin(cx, cy, r):
    """Discs stacked through the coin's thickness. Each slides by depth*sin and narrows by cos, which is a turning solid."""
    layers, half, steps = 13, 5.5, 24
    css, art = [], []
    for i in range(layers):
        depth = -half + 2 * half * i / (layers - 1)
        frames = []
        for k in range(steps + 1):
            turn = -math.pi / 2 + math.pi * k / steps
            frames.append(f"{100*k/steps:.2f}%{{transform:rotate(17deg) translateX({depth*math.sin(turn):.2f}px) scaleX({max(math.cos(turn), .02):.3f}) rotate(-17deg)}}")
        css.append(f"@keyframes c{i}{{{''.join(frames)}}}.c{i}{{animation:c{i} 8s linear infinite -4s}}")
        metal = "#e9e7e2" if i == layers - 1 else ("#aaa8a3" if i == layers - 2 else "#5d5c59")
        art.append(f'<g class="c{i}"><circle r="30" fill="{metal}" mask="url(#cut)"/></g>')
    css.append("@keyframes sheen{0%,100%{opacity:.75}50%{opacity:.1}}.sheen{animation:sheen 8s linear infinite -4s}")
    letter = "".join(f'<path d="{d}"/>' for d in STROKES)
    defs = (f'<mask id="cut" maskUnits="userSpaceOnUse" x="-32" y="-32" width="64" height="64"><circle r="31" fill="#fff"/>'
            f'<g transform="translate(-22 -23)" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{letter}</g></mask>')
    shade = f'<g class="c{layers-1}"><circle class="sheen" r="30" fill="#55534f" mask="url(#cut)"/></g>'
    return "".join(css), defs, f'<g transform="translate({cx} {cy}) scale({r/30})">{"".join(art)}{shade}</g>'


def hero():
    css, defs, art = coin(600, 150, 84)
    names = "".join(f'<tspan fill="#f5f3ef" font-weight="600">{escape(n)}</tspan><tspan fill="#969490" font-size="15" dx="8">YC {b}</tspan><tspan dx="34"> </tspan>' for n, b in PROJECTS)
    width = 4300
    row = f'<text y="0" font-size="23" textLength="{width-60}">{names}</text>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" role="img" aria-label="hireox. Show your work before the interview.">
<style>{css}text{{font-family:{SANS}}}.row{{animation:row 80s linear infinite}}@keyframes row{{to{{transform:translateX(-{width}px)}}}}.up{{animation:up .9s cubic-bezier(.16,1,.3,1) both}}@keyframes up{{from{{opacity:0;transform:translateY(20px)}}}}{STILL}</style>
<defs>{defs}<linearGradient id="edge"><stop offset="0" stop-color="#000"/><stop offset=".08" stop-color="#000" stop-opacity="0"/><stop offset=".92" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient><clipPath id="box"><rect width="1200" height="560" rx="24"/></clipPath></defs>
<g clip-path="url(#box)"><rect width="1200" height="560" fill="#000"/>{art}
<g class="up"><text x="600" y="338" text-anchor="middle" fill="#f5f3ef" font-size="66" font-weight="700" letter-spacing="-2.6">Show your work</text><text x="600" y="408" text-anchor="middle" fill="#f5f3ef" font-size="66" font-weight="700" letter-spacing="-2.6">before the interview.</text></g>
<path d="M0 462H1200" stroke="#232326"/><g transform="translate(40 519)"><g class="row">{row}<g transform="translate({width} 0)">{row}</g></g></g><rect y="470" width="1200" height="88" fill="url(#edge)"/></g></svg>'''


def terminal():
    ok = ["A final answer ends the run", "Calls run together and come back in order", "A tool that throws doesn't end the run", "An unknown tool is answered with the real ones",
          "Long results are cut and say by how much", "Stops at the step limit", "Stops when the model repeats itself", "The model can't change the run's messages"]
    total, css, out = 14, [], []

    def at(n, start, end, body):
        a, b = 100 * start / total, 100 * end / total
        css.append(f"@keyframes t{n}{{0%,{a:.2f}%{{opacity:0}}{a+.01:.2f}%,{b:.2f}%{{opacity:1}}{b+.01:.2f}%,100%{{opacity:0}}}}.t{n}{{animation:t{n} {total}s step-end infinite}}")
        out.append(f'<g class="t{n}">{body}</g>')

    def line(y, text, fill="#f5f3ef"):
        return f'<text x="40" y="{y}" fill="{fill}">{text}</text>'

    out.append(line(92, '<tspan fill="#969490">$</tspan> node hireox.mjs check agent-loop'))
    n = 0
    at(n, .8, 6, line(132, "Fix an agent that won't stop: 1 of 8 checks passed", "#e8c184"))
    for i, name in enumerate(ok):
        n += 1
        mark = '<tspan fill="#73ce95">pass</tspan>' if i == 0 else '<tspan fill="#f2897c">FAIL</tspan>'
        at(n, 1 + i * .15, 6, line(172 + i * 30, f"{mark}  {name}"))
    n += 1
    at(n, 6.2, 7.6, line(132, "src/index.js changed, running the checks again", "#969490"))
    # The finished run is also what a visitor who asked for no motion sees.
    final = line(132, "Fix an agent that won't stop: 8 of 8 checks passed", "#73ce95") + "".join(
        line(172 + i * 30, f'<tspan fill="#73ce95">pass</tspan>  {name}') for i, name in enumerate(ok))
    n += 1
    at(n, 7.6, total, final)
    hide = ",".join(f".t{i}" for i in range(n))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 430" role="img" aria-label="An assignment goes from 1 of 8 checks passed to 8 of 8.">
<style>{"".join(css)}text{{font:17px {MONO};white-space:pre}}{STILL}@media (prefers-reduced-motion:reduce){{{hide}{{opacity:0}}}}</style>
<rect x=".5" y=".5" width="899" height="429" rx="18" fill="#0b0b0d" stroke="#232326"/><g fill="#3a3a3e"><circle cx="30" cy="28" r="6"/><circle cx="50" cy="28" r="6"/><circle cx="70" cy="28" r="6"/></g><path d="M0 54H900" stroke="#232326"/>{"".join(out)}</svg>'''


for name, picture in (("hero", hero()), ("terminal", terminal())):
    import xml.dom.minidom
    xml.dom.minidom.parseString(picture)
    (HERE / f"{name}.svg").write_text(picture)
    print(name, len(picture))
