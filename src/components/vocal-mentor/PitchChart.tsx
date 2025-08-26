
'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

export interface PitchData {
  time: number;
  userPitch: number;
  referencePitch: number;
}

interface PitchChartProps {
  data: PitchData[];
}

export function PitchChart({ data }: PitchChartProps) {
  const chartConfig = {
    userPitch: {
      label: 'Your Pitch',
      color: 'hsl(var(--accent))',
    },
    referencePitch: {
      label: 'Reference Pitch',
      color: 'hsl(var(--primary))',
    },
  };

  // Convert Hz to a more readable format, perhaps a relative scale or just keep as is.
  // For this implementation, we will use the raw Hz values.
  const formattedData = data.map(item => ({
    ...item,
    // Hide 0 values from the chart to avoid a flat line at the bottom
    userPitch: item.userPitch || null, 
  }));

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <ResponsiveContainer>
        <LineChart
          data={formattedData}
          margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 0,
          }}
        >
          <XAxis
            dataKey="time"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(value) => `${value}s`}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis 
            domain={['dataMin - 20', 'dataMax + 20']} 
            tickFormatter={(value) => `${Math.round(value)} Hz`}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
           />
          <Tooltip
            cursor={{ stroke: 'hsl(var(--border))', strokeDasharray: '3 3' }}
            content={<ChartTooltipContent 
                formatter={(value, name) => (
                    <div className="flex items-center">
                        <div className="w-2.5 h-2.5 rounded-full mr-2" style={{backgroundColor: name === 'userPitch' ? chartConfig.userPitch.color : chartConfig.referencePitch.color}}></div>
                        <span className="capitalize mr-2 text-muted-foreground">{name === 'userPitch' ? 'Your Pitch:' : 'Reference:'}</span>
                        <span className="font-bold">{value ? `${Math.round(value as number)} Hz` : 'N/A'}</span>
                    </div>
                )}
                labelFormatter={(label) => `Time: ${label}s`}
            />}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="userPitch"
            stroke={chartConfig.userPitch.color}
            strokeWidth={2}
            dot={false}
            name="Your Pitch"
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="referencePitch"
            stroke={chartConfig.referencePitch.color}
            strokeWidth={2}
            dot={false}
            name="Reference Pitch"
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
