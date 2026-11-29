<!-- This README file is going to be the one displayed on the Grafana.com website for your plugin. Uncomment and replace the content here before publishing.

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