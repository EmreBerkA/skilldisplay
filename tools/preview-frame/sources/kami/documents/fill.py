# fill.py <template> <body.html> <out.html> KEY=VALUE ...  : copy a Kami template, keep its head and CSS, put in our body
import sys, re
tpl, body, out = sys.argv[1:4]
s = open(tpl, encoding="utf-8").read()
head = s[: s.index("\n<body") + 1]
for kv in sys.argv[4:]:
    k, v = kv.split("=", 1)
    head = head.replace("{{" + k + "}}", v)
b = open(body, encoding="utf-8").read()
# css tweaks come from a side file: body.html.css with lines "old ==> new"
try:
    for line in open(body + ".css", encoding="utf-8"):
        if "==>" in line:
            old, new = [x.strip() for x in line.split("==>")]
            assert old in head, old
            head = head.replace(old, new)
except FileNotFoundError:
    pass
open(out, "w", encoding="utf-8").write(head + b + "\n</html>\n")
