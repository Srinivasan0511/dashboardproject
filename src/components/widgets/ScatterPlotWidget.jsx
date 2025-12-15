import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

// Generate random scatter plot data
const generateScatterData = () => {
    const data = []
    for (let i = 0; i < 100; i++) {
        data.push({
            x: Math.random() * 4,
            y: Math.random() * 5,
        })
    }
    return data
}

const data = generateScatterData()

function ScatterPlotWidget({ title = 'Monthly Financial Overview' }) {
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', fontSize: '14px', fontWeight: '500', color: '#1a1a1a' }}>
                {title}
            </div>
            <div style={{ flex: 1, padding: '0 16px 16px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="0" stroke="#e0e0e0" />
                        <XAxis
                            type="number"
                            dataKey="x"
                            name="X Axis"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#666', fontSize: 12 }}
                            label={{ value: 'X Axis', position: 'insideBottom', offset: -5, fontSize: 12, fill: '#666' }}
                            domain={[0, 4]}
                            ticks={[0, 1, 2, 3, 4]}
                            tickFormatter={(value) => `X-${value}`}
                        />
                        <YAxis
                            type="number"
                            dataKey="y"
                            name="Y Axis"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#666', fontSize: 12 }}
                            label={{ value: 'Y Axis', angle: -90, position: 'insideLeft', fontSize: 12, fill: '#666' }}
                            domain={[0, 5]}
                            ticks={[0, 1, 2, 3, 4, 5]}
                            tickFormatter={(value) => `Y-${value}`}
                        />
                        <Scatter
                            data={data}
                            fill="#52c9a8"
                        />
                    </ScatterChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default ScatterPlotWidget
