import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts'

const data = [
    { month: 'Jan', value: 1.8 },
    { month: 'Feb', value: 1.2 },
    { month: 'Mar', value: 2.1 },
    { month: 'Apr', value: 1.5 },
    { month: 'May', value: 2.8 },
    { month: 'Jun', value: 3.0 },
    { month: 'Jul', value: 2.4 },
    { month: 'Aug', value: 1.8 },
    { month: 'Sep', value: 2.2 },
    { month: 'Oct', value: 2.6 },
    { month: 'Nov', value: 3.5 },
    { month: 'Dec', value: 3.8 },
]

function AreaChartWidget({ title = 'Monthly Financial Overview' }) {
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', fontSize: '14px', fontWeight: '500', color: '#1a1a1a' }}>
                {title}
            </div>
            <div style={{ flex: 1, padding: '0 16px 16px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8BB9F9" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8BB9F9" stopOpacity={0.1} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="0" stroke="#f0f0f0" vertical={false} />
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#666', fontSize: 11 }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#666', fontSize: 11 }}
                            domain={[0, 4]}
                            ticks={[0, 1, 2, 3, 4]}
                            tickFormatter={(value) => `Y-${value}`}
                        />
                        <Tooltip />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#5B9FED"
                            strokeWidth={2}
                            fill="url(#colorValue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default AreaChartWidget
