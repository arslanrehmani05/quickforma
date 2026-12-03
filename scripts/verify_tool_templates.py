"""Template audit (npm run verify).

Checks that every tool in the catalog is mapped to a React component in src/data/toolComponentMap.json,
that the component file exists and exports that component, and that the Astro tool page renders the
shared SEO sections for every tool.
"""
import json
import os
import re
import sys

script_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(script_dir)

catalog_file = os.path.join(project_root, "src", "data", "toolsCatalog.ts")
map_file = os.path.join(project_root, "src", "data", "toolComponentMap.json")
tool_page = os.path.join(project_root, "astro", "pages", "tools", "[id].astro")

with open(catalog_file, "r") as f:
    catalog_content = f.read()
tool_ids = re.findall(r'^ {4}"id": "([a-z0-9-]+)"', catalog_content, re.M)
print(f"🔍 Auditing {len(tool_ids)} tools in TOOLS_CATALOG...")

with open(map_file, "r") as f:
    component_map = json.load(f)

with open(tool_page, "r") as f:
    page = f.read()
if "import ToolSeoSections" not in page or "<ToolSeoSections" not in page:
    print("❌ ERROR: astro/pages/tools/[id].astro does not render ToolSeoSections!")
    sys.exit(1)

problems = []
for tid in tool_ids:
    component = component_map.get(tid)
    if not component:
        problems.append(f"{tid}: not in src/data/toolComponentMap.json")
        continue
    path = os.path.join(project_root, "src", "components", "tools", f"{component}.tsx")
    if not os.path.exists(path):
        problems.append(f"{tid}: missing file src/components/tools/{component}.tsx")
        continue
    with open(path, "r") as f:
        if not re.search(rf"export (const|function) {component}\b", f.read()):
            problems.append(f"{tid}: {component}.tsx does not export {component}")

extra = [k for k in component_map if k not in set(tool_ids)]
if extra:
    problems.append(f"mapped but not in catalog: {', '.join(extra)}")

if problems:
    print(f"❌ ERROR: {len(problems)} problems:")
    for p in problems:
        print(f"   - {p}")
    sys.exit(1)

print(f"✅ SUCCESS: All {len(tool_ids)} catalog tools map to an existing component, and the tool page renders the SEO sections.")
