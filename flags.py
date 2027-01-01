import json
import xml.etree.ElementTree as ET
from pathlib import Path

country_json = open("country.json")
flags = json.load(country_json)
flags.sort(key=lambda x: x["name"])
country_codes = [flag["code"] for flag in flags]

with open("country.json", "w", encoding='utf8') as output:
    json.dump(flags, output, indent=2, sort_keys=True, ensure_ascii=False)

all_good = True

for size in ("1x1", "4x3"):
    directory = Path("flags") / size
    files = {path.stem: path for path in sorted(directory.glob("*.svg"))}

    for code in country_codes:
        if code not in files:
            print("Flag icon not found:", directory / f"{code}.svg")
            all_good = False

    # The two sizes of a flag intentionally share IDs.
    seen_ids = {}
    for code, path in files.items():
        if code not in country_codes:
            print("Code not found in country.json:", path)
            all_good = False

        try:
            root = ET.parse(path).getroot()
        except ET.ParseError as error:
            print(f"{path}: {error}")
            all_good = False
            continue

        expected_id = f"flag-icons-{code}"
        if root.get("id") != expected_id:
            print(f"{path}: expected root ID '{expected_id}'")
            all_good = False

        for element in root.iter():
            svg_id = element.get("id")
            if svg_id is None:
                continue
            if svg_id in seen_ids:
                print(f"{path}: duplicate ID '{svg_id}', also in {seen_ids[svg_id]}")
                all_good = False
            else:
                seen_ids[svg_id] = path


if all_good:
    print("All flag icons and country.json are in sync.")
    exit(0)
exit(1)
