import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface ChartData {
  date: string;
  weight?: number;
  volume?: number;
  estimated1RM?: number;
  reps?: number;
}

interface ProgressChartProps {
  data: ChartData[];
  dataKey: 'weight' | 'volume' | 'estimated1RM' | 'reps';
  title: string;
  color?: string;
  unit?: string;
}

export default function ProgressChart({
  data,
  dataKey,
  title,
  color = '#5ec8ea',
  unit = '',
}: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-dark-500">
        No data yet
      </div>
    );
  }

  // Sort data chronologically (oldest first) to show progress going up
  const sortedData = [...data].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-50 border border-dark-100 rounded-lg p-3">
          <p className="text-xs text-dark-500">{label}</p>
          <p className="text-lg font-semibold text-white">
            {payload[0].value?.toLocaleString()} {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      {title && <h3 className="text-sm font-medium text-dark-400 mb-3">{title}</h3>}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sortedData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={40}
              tickFormatter={(value) => {
                // Shorten date format for readability
                const parts = value.split('/');
                if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
                return value;
              }}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={35}
              tickFormatter={(value) => {
                if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
                return value;
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#gradient-${dataKey})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
