import React from 'react';
import { PanelProps } from '@grafana/data';
import { SimpleOptions } from '../types';
import { TemperatureChart } from './TemperatureChart';
export const SimplePanel: React.FC<PanelProps<SimpleOptions>> = ({ data }) => {
  const field = data.series
    .flatMap((series) => series.fields)
    .find((item) => item.name === 'temp_c');

  const values = field?.values ?? [];
  const temperature = values[values.length - 1];

  return (
    <div style={{ padding: 16 }}>
      <h2>Temperature</h2>
      <p>
        {typeof temperature === 'number' && Number.isFinite(temperature)
          ? `${temperature.toFixed(1)} °C`
          : 'No measurement available'}
      </p>
      <TemperatureChart
  values={values.filter((value): value is number =>
    typeof value === 'number' && Number.isFinite(value)
  )}
/>
      <p>Developed by Mehmet Mert Seyhan</p>
    </div>
  );
};