import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';

interface ScatterDataPoint {
  x: number;
  y: number;
  z: number;
  name: string;
  valueLevel: string;
}

interface ScatterChartProps {
  data: ScatterDataPoint[];
  height?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

const VALUE_LEVEL_COLORS: Record<string, string> = {
  high: '#165DFF',
  potential: '#00B42A',
  maintain: '#FF7D00',
  churn: '#F53F3F',
};

export default function ScatterChart({
  data,
  height = 350,
  xAxisLabel = '消费频次',
  yAxisLabel = '客单价',
}: ScatterChartProps) {
  const xMax = Math.max(...data.map(d => d.x)) + 2;
  const yMax = Math.max(...data.map(d => d.y)) + 500;
  const xMid = xMax / 2;
  const yMid = yMax / 2;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E6EB" />
        <XAxis
          type="number"
          dataKey="x"
          name={xAxisLabel}
          tick={{ fontSize: 11, fill: '#86909C' }}
          tickLine={false}
          axisLine={{ stroke: '#E5E6EB' }}
          label={{ value: xAxisLabel, position: 'bottom', offset: 0, style: { fontSize: '12px', fill: '#86909C' } }}
          domain={[0, xMax]}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={yAxisLabel}
          tick={{ fontSize: 11, fill: '#86909C' }}
          tickLine={false}
          axisLine={{ stroke: '#E5E6EB' }}
          label={{ value: yAxisLabel, angle: -90, position: 'left', offset: 10, style: { fontSize: '12px', fill: '#86909C' } }}
          domain={[0, yMax]}
          tickFormatter={(value) => `¥${value}`}
        />
        <Tooltip
          cursor={{ strokeDasharray: '3 3' }}
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #E5E6EB',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) => {
            if (name === yAxisLabel) return [`¥${value}`, name];
            return [value, name];
          }}
        />
        <ReferenceLine x={xMid} stroke="#C9CDD4" strokeDasharray="3 3" />
        <ReferenceLine y={yMid} stroke="#C9CDD4" strokeDasharray="3 3" />
        <Scatter
          name="客户"
          data={data}
          fill="#165DFF"
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={VALUE_LEVEL_COLORS[entry.valueLevel] || '#165DFF'}
              fillOpacity={0.7}
              stroke={VALUE_LEVEL_COLORS[entry.valueLevel] || '#165DFF'}
              strokeWidth={1}
            />
          ))}
        </Scatter>
      </RechartsScatterChart>
    </ResponsiveContainer>
  );
}
