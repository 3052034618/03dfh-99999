import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatShortDate } from '@/utils/format';

interface LineChartProps {
  data: Array<Record<string, any>>;
  xKey: string;
  lines: Array<{
    key: string;
    name: string;
    color: string;
  }>;
  height?: number;
  showLegend?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export default function LineChart({
  data,
  xKey,
  lines,
  height = 300,
  showLegend = true,
  xAxisLabel,
  yAxisLabel,
}: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: yAxisLabel ? 10 : -10, bottom: xAxisLabel ? 20 : 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E6EB" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 11, fill: '#86909C' }}
          tickLine={false}
          axisLine={{ stroke: '#E5E6EB' }}
          tickFormatter={(value) => formatShortDate(value)}
          label={xAxisLabel ? { value: xAxisLabel, position: 'bottom', offset: 0, fontSize: 12, fill: '#86909C' } : undefined}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#86909C' }}
          tickLine={false}
          axisLine={false}
          label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft', fontSize: 12, fill: '#86909C' } : undefined}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #E5E6EB',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '12px',
          }}
          labelFormatter={(label) => formatShortDate(label)}
        />
        {showLegend && (
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={6}
            wrapperStyle={{ fontSize: '12px', paddingBottom: '10px' }}
          />
        )}
        {lines.map((line) => (
          <Line
            key={line.key}
            type="monotone"
            dataKey={line.key}
            name={line.name}
            stroke={line.color}
            strokeWidth={2}
            dot={{ fill: line.color, strokeWidth: 2, r: 3 }}
            activeDot={{ r: 5, stroke: line.color, strokeWidth: 2, fill: '#fff' }}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
