import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList } from 'recharts'

const data = [
    { month: 'Jan', value: 2500 },
    { month: 'Feb', value: 3200 },
    { month: 'Mar', value: 2800 },
    { month: 'Apr', value: 4500 },
    { month: 'May', value: 3800 },
    { month: 'Jun', value: 4200 },
]

function BarChartWidget({ title = 'Monthly Revenue' }) {
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', fontSize: '14px', fontWeight: '500', color: '#1a1a1a' }}>
                {title}
            </div>
            <div style={{ flex: 1, padding: '0 16px 16px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 5 }} barCategoryGap="3.5%">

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
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Bar dataKey="value" fill="#52c9a8" radius={[4, 4, 0, 0]} maxBarSize={40}>
                            <LabelList
                                dataKey="value"
                                position="top"
                                style={{ fill: '#666', fontSize: 11, fontWeight: 500 }}
                                formatter={(value) => `$${value}`}
                            />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default BarChartWidget
