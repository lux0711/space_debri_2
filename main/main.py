from pathlib import Path

import pandas as pd
import math
from sgp4.api import Satrec, jday

_ROOT = Path(__file__).resolve().parent

# Function to convert position vectors to lat, lon, alt
def position_to_latlon(r):
    earth_radius = 6378.137  # Earth radius in km
    altitude = math.sqrt(r[0]**2 + r[1]**2 + r[2]**2) - earth_radius
    latitude = math.degrees(math.asin(r[2] / math.sqrt(r[0]**2 + r[1]**2 + r[2]**2)))
    longitude = math.degrees(math.atan2(r[1], r[0]))
    return latitude, longitude, altitude

# Function to propagate TLE and get lat, lon, alt for a specific time
def tle_to_latlon(tle_line1, tle_line2, year, month, day, hour, minute, second):
    satellite = Satrec.twoline2rv(tle_line1, tle_line2)
    jd, fr = jday(year, month, day, hour, minute, second)
    e, r, v = satellite.sgp4(jd, fr)
    if e == 0:
        return position_to_latlon(r)
    else:
        return None, None, None  # Return None if propagation failed

# Read the dataset (same folder as this script, or set CSV_PATH)
CSV_PATH = _ROOT / "cleaned_dataset.csv"
df = pd.read_csv(CSV_PATH)

# Define the specific date and time you want to calculate the position for
year = 2026
month = 1
day = 1
hour = 00
minute = 0
second = 0

# Prepare new columns for latitude, longitude, and altitude
latitudes = []
longitudes = []
altitudes = []

# Loop through the dataset and calculate lat/lon/alt for each entry
for index, row in df.iterrows():
    tle_line1 = row['TLE_LINE1']
    tle_line2 = row['TLE_LINE2']
    lat, lon, alt = tle_to_latlon(tle_line1, tle_line2, year, month, day, hour, minute, second)
    latitudes.append(lat)
    longitudes.append(lon)
    altitudes.append(alt)

# Add the calculated values to the DataFrame
df['Latitude'] = latitudes
df['Longitude'] = longitudes
df['Altitude'] = altitudes

out_path = _ROOT / "tle_with_latlon.csv"
df.to_csv(out_path, index=False)

print(f"Converted dataset saved as '{out_path}'")