const fs = require('fs');
const csv = require('csv-parser');

const csvFilePath = './newset.csv';
const outputFilePath = './satelites.json';

function readCSV(filePath) {
    const results = [];

    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            const formattedData = formatData(results);
            fs.writeFileSync(outputFilePath, JSON.stringify(formattedData, null, 2));
            console.log(`Data saved to ${outputFilePath}`);
        });
}

function formatData(data) {
    return data.map(item => ({
        id: item.OBJECT_ID,
        name: item.OBJECT_NAME,
        CENTER_NAME: item.CENTER_NAME,
        COUNTRY_CODE: item.COUNTRY_CODE,
        LAUNCH_DATE: item.LAUNCH_DATE,
        TLE_LINE1: item.TLE_LINE1,
        TLE_LINE2: item.TLE_LINE2,
        Location: {
            lat: parseFloat(item.Latitude),
            lon: parseFloat(item.Longitude),
            alt: parseFloat(item.Altitude)
        },
        size: item.SIZE
    }));
}

readCSV(csvFilePath);