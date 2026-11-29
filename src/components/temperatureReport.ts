import type { DataFrame } from '@grafana/data';

export interface TemperatureReading {
  timestamp: Date | null;
  temperatureC: number;
}

export function getTemperatureReadings(frames: DataFrame[]): TemperatureReading[] {
  for (const frame of frames) {
    const temperature = frame.fields.find((field) => field.name === 'temp_c');
    if (!temperature) {
      continue;
    }

    const time = frame.fields.find((field) => field.type === 'time' || field.name.toLowerCase() === 'time');
    const readings = temperature.values.flatMap((value, index): TemperatureReading[] => {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        return [];
      }
      const rawTime: unknown = time?.values[index];
      const date = typeof rawTime === 'string' || typeof rawTime === 'number' ? new Date(rawTime) : null;
      return [{ timestamp: date && Number.isFinite(date.getTime()) ? date : null, temperatureC: value }];
    });

    if (readings.length > 0) {
      if (readings.every((reading) => reading.timestamp !== null)) {
        readings.sort((a, b) => (a.timestamp?.getTime() ?? 0) - (b.timestamp?.getTime() ?? 0));
      }
      return readings;
    }
  }
  return [];
}

export function selectTemperatureReadings(readings: TemperatureReading[], from: string, to: string) {
  if (!from && !to) {
    return { readings, error: null };
  }

  const start = from ? Date.parse(from) : -Infinity;
  const end = to ? Date.parse(to) : Infinity;
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { readings: [], error: 'Enter a valid report date and time.' };
  }
  if (start > end) {
    return { readings: [], error: 'The end time must be on or after the start time.' };
  }

  return {
    readings: readings.filter(({ timestamp }) => {
      if (!timestamp) {
        return false;
      }
      const time = timestamp.getTime();
      return time >= start && time <= end;
    }),
    error: null,
  };
}

function averageTemperature(readings: TemperatureReading[]) {
  return readings.reduce((sum, reading) => sum + reading.temperatureC, 0) / readings.length;
}

export function temperatureGmailLink(readings: TemperatureReading[]) {
  const first = readings[0];
  const latest = readings.at(-1);
  const summary = [
    'Temperature report from Metric Panel',
    '',
    `Measurements: ${readings.length}`,
    `Latest temperature: ${latest?.temperatureC.toFixed(2)} °C`,
    `Average temperature: ${averageTemperature(readings).toFixed(2)} °C`,
    ...(first.timestamp && latest?.timestamp
      ? [`Range (UTC): ${first.timestamp.toISOString()} to ${latest.timestamp.toISOString()}`]
      : []),
  ];
  const draft = new URL('https://mail.google.com/mail/');
  draft.search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    su: 'Metric Panel temperature report',
    body: summary.join('\n'),
  }).toString();
  return draft.href;
}

export async function buildTemperatureWorkbook(readings: TemperatureReading[]): Promise<ArrayBuffer> {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Temperature');
  sheet.columns = [
    { header: 'Timestamp (UTC)', width: 24, style: { numFmt: 'yyyy-mm-dd hh:mm:ss' } },
    { header: 'Temperature (°C)', width: 20, style: { numFmt: '0.00' } },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  for (const reading of readings) {
    sheet.addRow([reading.timestamp, reading.temperatureC]);
  }
  const summary = sheet.addRow([
    'Average',
    { formula: `AVERAGE(B2:B${readings.length + 1})`, result: averageTemperature(readings) },
  ]);
  summary.font = { bold: true };

  const bytes = await workbook.xlsx.writeBuffer();
  return new Uint8Array(bytes).buffer;
}

export async function downloadTemperatureReport(readings: TemperatureReading[]) {
  const bytes = await buildTemperatureWorkbook(readings);
  const url = URL.createObjectURL(
    new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'temperature-readings.xlsx';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
