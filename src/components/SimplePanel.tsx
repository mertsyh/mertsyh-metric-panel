import React, { useId, useState } from 'react';
import type { PanelProps } from '@grafana/data';
import { Button, Input, LinkButton } from '@grafana/ui';
import type { SimpleOptions } from '../types';
import { TemperatureChart } from './TemperatureChart';
import {
  downloadTemperatureReport,
  getTemperatureReadings,
  selectTemperatureReadings,
  temperatureGmailLink,
} from './temperatureReport';

export const SimplePanel: React.FC<PanelProps<SimpleOptions>> = ({ data, height }) => {
  const [exportState, setExportState] = useState<'idle' | 'exporting' | 'failed'>('idle');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const rangeId = useId();
  const readings = getTemperatureReadings(data.series);
  const report = selectTemperatureReadings(readings, from, to);
  const canShare = report.readings.length > 0;
  const temperature = readings.at(-1)?.temperatureC;

  const downloadExcel = async () => {
    if (!canShare) {
      return;
    }
    setExportState('exporting');
    try {
      await downloadTemperatureReport(report.readings);
      setExportState('idle');
    } catch {
      setExportState('failed');
    }
  };

  return (
    <div style={{ padding: 16, maxHeight: height, boxSizing: 'border-box', overflowY: 'auto' }}>
      <h2>Temperature</h2>
      <p>{temperature === undefined ? 'No measurement available' : `${temperature.toFixed(1)} °C`}</p>
      <TemperatureChart values={readings.map((reading) => reading.temperatureC)} />
      <p>Developed by Mehmet Mert Seyhan</p>
      {readings.length > 0 && (
        <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <legend>Report date range (local time)</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBlock: 8 }}>
            <div>
              <label htmlFor={`${rangeId}-from`}>From</label>
              <Input
                id={`${rangeId}-from`}
                type="datetime-local"
                step={1}
                value={from}
                onChange={(event) => setFrom(event.currentTarget.value)}
              />
            </div>
            <div>
              <label htmlFor={`${rangeId}-to`}>To</label>
              <Input
                id={`${rangeId}-to`}
                type="datetime-local"
                step={1}
                value={to}
                onChange={(event) => setTo(event.currentTarget.value)}
              />
            </div>
          </div>
          {report.error ? (
            <p role="alert">{report.error}</p>
          ) : (
            <p aria-live="polite">
              {canShare
                ? `${report.readings.length} of ${readings.length} measurements selected`
                : 'No timestamped measurements in the selected range.'}
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <Button size="sm" onClick={downloadExcel} disabled={!canShare || exportState === 'exporting'}>
              {exportState === 'exporting' ? 'Preparing Excel file…' : 'Download Excel'}
            </Button>
            {canShare ? (
              <LinkButton
                size="sm"
                variant="secondary"
                href={temperatureGmailLink(report.readings)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Share via Gmail
              </LinkButton>
            ) : (
              <Button size="sm" variant="secondary" disabled>
                Share via Gmail
              </Button>
            )}
          </div>
        </fieldset>
      )}
      {exportState === 'failed' && <p role="alert">Excel download failed. Please try again.</p>}
    </div>
  );
};
