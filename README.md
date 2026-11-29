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

### Hardware Setup

![ESP32 hardware used for the live temperature demo](docs/esp32.jpg)

### Optional: Use Your Own ESP32

You only need an **ESP32, a BME280 I²C breakout, and a USB data cable**. The TFT display in the video is optional. This setup reads the sensor over USB with ESP32 Wi-Fi off.

1. **Wire the sensor.** On a typical ESP32 DevKit V1, connect BME280 power to **3.3 V**, GND to GND, SDA to **GPIO 21**, and SCL to **GPIO 22**. Check your board’s pinout first. If you use different pins, edit `I2C_SDA` and `I2C_SCL` in the [sketch](esp32/temperature_usb/temperature_usb.ino).
2. **Upload the sketch.** In Arduino IDE, install the ESP32 board support and the **Adafruit BME280 Library** with its dependencies. Open the sketch, select your board and USB port, and upload. Check for lines such as `temp_c=24.50` in the Serial Monitor at **115200 baud**, then close the monitor.
3. **Start the USB bridge.** Run these from the project folder in **Windows PowerShell**. Replace `COM9` with your ESP32’s actual port. Leave the terminal open and verify that [localhost:8765/readings](http://localhost:8765/readings) returns readings.

   ```powershell
   python -m pip install -r esp32/requirements.txt
   python esp32/usb_bridge.py --port COM9
   ```

4. **Connect Grafana.** Install the **Infinity** data source plugin, then add an Infinity data source named `ESP32 USB Temperature`. Add `http://host.docker.internal:8765` to its **Allowed hosts**. In **Dashboards → New → Import**, upload [live-dashboard.json](esp32/live-dashboard.json), choose that data source, and import. The live dashboard refreshes every five seconds. Keep the default TestData dashboard for demonstrations without hardware.

## Export and Share Temperature Data

The provisioned dashboard uses sample temperatures from Grafana TestData. The ESP32 is optional.

Set **From** and **To** to include only measurements in the selected interval. The fields use your browser’s local time and include both endpoints. Leave either field blank for an open end or both fields blank to include all measurements returned by the panel query. The range only filters measurements that Grafana has already returned; it does not fetch older data.

- **Download Excel** saves the selected measurements as `temperature-readings.xlsx`, with UTC timestamps, numeric temperatures, and an average.
- **Share via Gmail** opens a prefilled Gmail draft with a summary of the same selected measurements. Sign in to Gmail if prompted. Enter the recipient and send it yourself. You can attach the downloaded workbook manually.
