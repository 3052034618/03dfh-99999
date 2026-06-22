import {
  FunnelChart as RechartsFunnelChart,
  Funnel,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from 'recharts';

interface FunnelChartProps {
  data: Array<{
    name: string;
    value: number;
    rate: number;
  }>;
  height?: number;
}

const COLORS = ['#165DFF', '#2C87FF', '#5BA2FF', '#8ABDFF', '#B9D8FF'];

export default function FunnelChart({ data, height = 400 }: FunnelChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsFunnelChart margin={{ top: 20, right: 150, bottom: 20, left: 20 }}>
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #E5E6EB',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) => {
            const item = data.find(d => d.name === name);
            return [
              <div className="space-y-1">
                <div>数量: <span className="font-semibold">{value}</span></div>
                {item && item.rate < 1 && (
                  <div>转化率: <span className="font-semibold text-primary-600">{(item.rate * 100).toFixed(1)}%</span></div>
                )}
              </div>,
              name
            ];
          }}
        />
        <Funnel
          dataKey="value"
          data={data}
          isAnimationActive
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={COLORS[index % COLORS.length]}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
          <LabelList
            dataKey="name"
            position="right"
            fill="#1D2129"
            fontSize={13}
            fontWeight={500}
          />
          <LabelList
            dataKey="value"
            position="center"
            fill="#fff"
            fontSize={14}
            fontWeight={600}
          />
        </Funnel>
      </RechartsFunnelChart>
    </ResponsiveContainer>
  );
}
