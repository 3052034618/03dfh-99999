import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface BarChartProps {
  data: Array<Record<string, any>>;
  xKey: string;
  bars: Array<{
    key: string;
    name: string;
    color?: string;
  }>;
  height?: number;
  showLegend?: boolean;
  horizontal?: boolean;
}

export default function BarChart({
  data,
  xKey,
  bars,
  height = 300,
  showLegend = true,
  horizontal = false,
}: BarChartProps) {
  const Chart = horizontal ? RechartsBarChart : RechartsBarChart;
  
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 10, right: 10, left: horizontal ? 60 : -10, bottom: 0 }} layout={horizontal ? 'vertical' : 'horizontal'}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E6EB" vertical={!horizontal} horizontal={horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={{ fontSize: 11, fill: '#86909C' }} tickLine={false} axisLine={{ stroke: '#E5E6EB' }} />
            <YAxis dataKey={xKey} type="category" tick={{ fontSize: 11, fill: '#86909C' }} tickLine={false} axisLine={false} width={60} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#86909C' }} tickLine={false} axisLine={{ stroke: '#E5E6EB' }} />
            <YAxis tick={{ fontSize: 11, fill: '#86909C' }} tickLine={false} axisLine={false} />
          </>
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #E5E6EB',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '12px',
          }}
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
        {bars.map((bar) => (
          <Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.name}
            fill={bar.color || '#165DFF'}
            radius={[4, 4, 0, 0]}
            barSize={horizontal ? 20 : 32}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={typeof entry.color === 'string' ? entry.color : bar.color || '#165DFF'} />
            ))}
          </Bar>
        ))}
      </Chart>
    </ResponsiveContainer>
  );
}
