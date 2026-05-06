"""
Convert main.py output (tle_with_latlon.csv) into csv_reader/satelites.json
for the Space Debris Three.js viewer.
"""
import json
from pathlib import Path

import pandas as pd

_ROOT = Path(__file__).resolve().parent
_INPUT = _ROOT / "tle_with_latlon.csv"
_OUTPUT = (
    _ROOT
    / "my_project"
    / "threejsmain"
    / "Space Debris Tracker Using Satellite Data"
    / "csv_reader"
    / "satelites.json"
)


def main() -> None:
    df = pd.read_csv(_INPUT)
    records = []
    for _, row in df.iterrows():
        lat, lon, alt = row.get("Latitude"), row.get("Longitude"), row.get("Altitude")
        if pd.isna(lat) or pd.isna(lon) or pd.isna(alt):
            continue
        size = row.get("SIZE")
        if pd.isna(size) or str(size).strip() == "":
            size = "SMALL"
        else:
            size = str(size).strip()
        records.append(
            {
                "id": str(row["OBJECT_ID"]),
                "name": str(row["OBJECT_NAME"]),
                "CENTER_NAME": str(row.get("CENTER_NAME", "EARTH")),
                "COUNTRY_CODE": str(row.get("COUNTRY_CODE", "")),
                "LAUNCH_DATE": str(row.get("LAUNCH_DATE", "")),
                "TLE_LINE1": str(row["TLE_LINE1"]),
                "TLE_LINE2": str(row["TLE_LINE2"]),
                "Location": {
                    "lat": float(lat),
                    "lon": float(lon),
                    "alt": float(alt),
                },
                "size": size,
            }
        )
    _OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    _OUTPUT.write_text(json.dumps(records, indent=2), encoding="utf-8")
    print(f"Wrote {len(records)} debris points to {_OUTPUT}")


if __name__ == "__main__":
    main()
