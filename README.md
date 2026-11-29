# Metric Panel

Metric Panel is a custom Grafana panel plugin developed for the SEN0415 Advanced Web Programming course at İstanbul Kültür University. The panel displays the developer’s name on a Grafana dashboard.

**Developer:** Mehmet Mert Seyhan

## Requirements

- Node.js 24.5 or later in the 24.x series
- npm
- Docker Desktop with Docker Compose
- WSL 2 with Ubuntu if using Windows

## Installation and Build

Open a terminal in the project folder and run:

```bash
npm install
npm run build
```

The build creates the plugin files in the `dist/` directory.

## Run the Plugin

Start Docker Desktop, then run the following command from the project folder:

```bash
npm run server
```

1. Open [Grafana](http://localhost:3000) in your browser.
2. Go to **Dashboards** and open **Provisioned Metric Panel dashboard**.
3. Verify that the panel on the left displays **Developed by Mehmet Mert Seyhan**.

## Live ESP32 Dashboard

The live demo uses a BME280 connected to an ESP32. Measurements reach Grafana over USB, and the dashboard refreshes every five seconds. The provisioned TestData dashboard runs without hardware.

![Live ESP32 temperature graph, report controls, and the ten latest timestamped measurements in Grafana](docs/live-esp32.png)

## Export and Share Temperature Data

The provisioned dashboard uses sample temperatures from Grafana TestData. The ESP32 is optional.

Set **From** and **To** to include only measurements in the selected interval. The fields use your browser’s local time and include both endpoints. Leave either field blank for an open end or both fields blank to include all measurements returned by the panel query. The range only filters measurements that Grafana has already returned; it does not fetch older data.

- **Download Excel** saves the selected measurements as `temperature-readings.xlsx`, with UTC timestamps, numeric temperatures, and an average.
- **Share via Gmail** opens a prefilled Gmail draft with a summary of the same selected measurements. Sign in to Gmail if prompted. Enter the recipient and send it yourself. You can attach the downloaded workbook manually.
