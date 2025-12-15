import { PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip } from 'recharts'

const data = [
    { name: 'Item - 1', value: 35 },
    { name: 'Item - 2', value: 20 },
    { name: 'Item - 3', value: 15 },
    { name: 'Item - 4', value: 12 },
    { name: 'Item - 5', value: 8 },
    { name: 'Item - 6', value: 6 },
    { name: 'Item - 7', value: 4 },
]

const COLORS = ['#5DD3CE', '#5B9FED', '#8B7FC7', '#B75C9D', '#6B5B8E', '#A855A8', '#7E52A0']

function PieChartWidget({ title = 'Products chart' }) {
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', fontSize: '14px', fontWeight: '500', color: '#1a1a1a' }}>
                {title}
            </div>
            <div style={{ flex: 1, padding: '0 16px 16px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="40%"
                            cy="50%"
                            innerRadius={0}
                            outerRadius="70%"
                            fill="#8884d8"
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Legend
                            verticalAlign="middle"
                            align="right"
                            layout="vertical"
                            iconType="square"
                            iconSize={12}
                            wrapperStyle={{ fontSize: '12px', paddingLeft: '10px' }}
                        />
                        <Tooltip formatter={(value) => `${value} %`} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default PieChartWidget
