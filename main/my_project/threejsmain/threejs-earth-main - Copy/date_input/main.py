from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
from sgp4.api import Satrec, jday
import math

app = Flask(__name__, static_folder="static")
CORS(app)


# Serve the index.html file when the root URL is accessed
@app.route('/')
def serve_index():
    return send_from_directory('templates', 'index.html')


# Existing process-date route
@app.route('/process-date', methods=['POST'])
def process_date():
    data = request.get_json()
    date = data.get('date')
    year, month, day = map(int, date.split('-'))
    hour, minute, second = 17, 0, 0  # Fixed time for now

    df = pd.read_csv('date_input/data/cleaned_dataset.csv')
    latitudes, longitudes, altitudes = [], [], []

    for _, row in df.iterrows():
        tle_line1, tle_line2 = row['TLE_LINE1'], row['TLE_LINE2']
        lat, lon, alt = tle_to_latlon(tle_line1, tle_line2, year, month, day,
                                      hour, minute, second)
        latitudes.append(lat)
        longitudes.append(lon)
        altitudes.append(alt)

    df['Latitude'], df['Longitude'], df[
        'Altitude'] = latitudes, longitudes, altitudes
    output_file = 'C:/Users/Adith Rajeev/Desktop/majpro/main/my_project/threejsmain/threejs-earth-main/csv_reader/newset.csv'
    df.to_csv(output_file, index=False)

    return jsonify({"message": f"Date {date} processed successfully!"})


# Function to convert position vectors to lat, lon, alt
def position_to_latlon(r):
    earth_radius = 6378.137
    altitude = math.sqrt(r[0]**2 + r[1]**2 + r[2]**2) - earth_radius
    latitude = math.degrees(
        math.asin(r[2] / math.sqrt(r[0]**2 + r[1]**2 + r[2]**2)))
    longitude = math.degrees(math.atan2(r[1], r[0]))
    return latitude, longitude, altitude


# Function to propagate TLE and get lat, lon, alt for a specific time
def tle_to_latlon(tle_line1, tle_line2, year, month, day, hour, minute,
                  second):
    satellite = Satrec.twoline2rv(tle_line1, tle_line2)
    jd, fr = jday(year, month, day, hour, minute, second)
    e, r, v = satellite.sgp4(jd, fr)
    if e == 0:
        return position_to_latlon(r)
    else:
        return None, None, None


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
