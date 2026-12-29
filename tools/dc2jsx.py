"""Convert a Design Component (.dc.html) file into a React + Vite project.

Usage: python3 dc2jsx.py <Main.dc.html> <output src dir>
Writes: template.jsx (markup as JSX), logic.js (the DCLogic class), styles.css.
"""
import json
import re
import sys
from html.parser import HTMLParser

VOID = {"input", "br", "img", "meta", "link", "hr", "area", "base", "col", "source", "wbr"}
ATTR_MAP = {
    "class": "className", "for": "htmlFor", "viewbox": "viewBox", "tabindex": "tabIndex",
    "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin",
    "fill-rule": "fillRule", "clip-rule": "clipRule", "readonly": "readOnly", "maxlength": "maxLength",
    "autocomplete": "autoComplete", "colspan": "colSpan", "rowspan": "rowSpan",
}
EVENTS = {"onclick": "onClick", "onchange": "onChange", "oninput": "onInput", "onkeydown": "onKeyDown",
          "onfocus": "onFocus", "onblur": "onBlur", "onsubmit": "onSubmit"}
HOLE = re.compile(r"\{\{\s*([^}]+?)\s*\}\}")


class Node:
    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.children = tag, attrs, []


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", [])
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs)
        self.stack[-1].children.append(n)
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def expr(path, scope):
    path = path.strip()
    if path in ("true", "false", "null") or re.fullmatch(r"-?\d+(\.\d+)?", path):
        return path
    root = path.split(".")[0]
    return path if root in scope else "v." + path


def interp(value, scope):
    """Attribute value -> JSX expression string (without braces)."""
    m = HOLE.fullmatch(value.strip())
    if m:
        return expr(m.group(1), scope)
    parts, last = [], 0
    for m in HOLE.finditer(value):
        parts.append(value[last:m.start()].replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${"))
        parts.append("${" + expr(m.group(1), scope) + "}")
        last = m.end()
    parts.append(value[last:].replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${"))
    return "`" + "".join(parts) + "`"


def camel(prop):
    if prop.startswith("--"):
        return prop
    return re.sub(r"-([a-z])", lambda m: m.group(1).upper(), prop)


def style_obj(value, scope):
    items = []
    for decl in value.split(";"):
        if ":" not in decl:
            continue
        k, val = decl.split(":", 1)
        k, val = k.strip(), val.strip()
        if not k:
            continue
        items.append(json.dumps(camel(k)) + ": " + (interp(val, scope) if HOLE.search(val) else json.dumps(val)))
    return "{" + ", ".join(items) + "}"


def attrs_jsx(attrs, scope):
    out = []
    for k, val in attrs:
        if k.startswith("hint-"):
            continue
        name = EVENTS.get(k, ATTR_MAP.get(k, k))
        if val is None:
            out.append(name)
            continue
        if k == "style":
            out.append("style={" + style_obj(val, scope) + "}")
        elif HOLE.search(val):
            out.append(name + "={" + interp(val, scope) + "}")
        else:
            out.append(name + "=" + json.dumps(val))
    return (" " + " ".join(out)) if out else ""


def text_jsx(t, scope):
    if not t.strip():
        return "" if "\n" in t else (json.dumps(t).join(["{", "}"]) if t else "")
    t = re.sub(r"\s*\n\s*", " ", t)
    out, last = [], 0
    for m in HOLE.finditer(t):
        if m.start() > last:
            out.append("{" + json.dumps(t[last:m.start()]) + "}")
        out.append("{" + expr(m.group(1), scope) + "}")
        last = m.end()
    if last < len(t):
        out.append("{" + json.dumps(t[last:]) + "}")
    return "".join(out)


def emit(node, scope, ind):
    pad = "  " * ind
    if isinstance(node, str):
        t = text_jsx(node, scope)
        return pad + t + "\n" if t else ""
    a = dict(node.attrs)
    if node.tag == "sc-for":
        item = a.get("as", "item")
        lst = interp(a["list"], scope)
        inner = scope | {item, "$index"}
        body = "".join(emit(c, inner, ind + 2) for c in node.children)
        return (f"{pad}{{({lst} || []).map(({item}, $index) => (\n"
                f"{pad}  <React.Fragment key={{$index}}>\n{body}{pad}  </React.Fragment>\n{pad}))}}\n")
    if node.tag == "sc-if":
        cond = interp(a["value"], scope)
        body = "".join(emit(c, scope, ind + 2) for c in node.children)
        return f"{pad}{{{cond} ? (\n{pad}  <>\n{body}{pad}  </>\n{pad}) : null}}\n"
    at = attrs_jsx(node.attrs, scope)
    if node.tag in VOID:
        return f"{pad}<{node.tag}{at} />\n"
    body = "".join(emit(c, scope, ind + 1) for c in node.children)
    if not body:
        return f"{pad}<{node.tag}{at}></{node.tag}>\n"
    return f"{pad}<{node.tag}{at}>\n{body}{pad}</{node.tag}>\n"


def main(src, outdir):
    s = open(src, encoding="utf-8").read()
    h0, h1 = s.index("<helmet>"), s.index("</helmet>")
    helmet = s[h0:h1]
    css = helmet[helmet.index("<style>") + 7: helmet.index("</style>")]
    x1 = s.index("</x-dc>")
    markup = s[h1 + len("</helmet>"):x1]
    sc = s.index('<script type="text/x-dc"')
    logic = s[s.index(">", sc) + 1: s.index("</script>", sc)]

    p = P()
    p.feed(markup)
    roots = [c for c in p.root.children if not isinstance(c, str)]
    assert len(roots) == 1, "expected one root element"
    jsx = emit(roots[0], set(), 2)

    open(f"{outdir}/styles.css", "w", encoding="utf-8").write(css.strip() + "\n")
    open(f"{outdir}/template.jsx", "w", encoding="utf-8").write(
        "// Generated from design/Main.dc.html by tools/dc2jsx.py. Edit the design or this file, not both.\n"
        "import React from 'react';\n\n"
        "export default function template(v) {\n  return (\n" + jsx + "  );\n}\n")
    open(f"{outdir}/logic.js", "w", encoding="utf-8").write(
        "// Data, business rules and view state. Ported from the <script> block of design/Main.dc.html.\n"
        "import { DCLogic } from './dclogic.js';\n\n" + logic.strip() + "\n\nexport default Component;\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
