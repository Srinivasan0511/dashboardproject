import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BarChartWidget from './widgets/BarChartWidget'
import PieChartWidget from './widgets/PieChartWidget'
import ScatterPlotWidget from './widgets/ScatterPlotWidget'
import DataTableWidget from './widgets/DataTableWidget'
import LineChartWidget from './widgets/LineChartWidget'
import AreaChartWidget from './widgets/AreaChartWidget'
import KPIWidget from './widgets/KPIWidget'

function DashboardView() {
    const navigate = useNavigate()
    const [widgets, setWidgets] = useState([])

    useEffect(() => {
        // Load widgets from localStorage
        const savedWidgets = localStorage.getItem('dashboardWidgets')
        if (savedWidgets) {
            try {
                const parsedWidgets = JSON.parse(savedWidgets)
                setWidgets(parsedWidgets)
            } catch (e) {
                console.error('Failed to load widgets:', e)
            }
        }
    }, [])

    const indexToPosition = (index) => ({
        row: Math.floor(index / 12),
        col: index % 12
    })

    const renderWidget = (widget) => {
        const pos = indexToPosition(widget.startCell)

        return (
            <div
                key={widget.id}
                className="dashboard-widget-card"
                style={{
                    gridColumn: `${pos.col + 1} / span ${widget.width}`,
                    gridRow: `${pos.row + 1} / span ${widget.height}`,
                }}
            >
                <div className="widget-card-header">
                    <span className="widget-card-title">{widget.title}</span>
                </div>
                <div className="widget-card-body">
                    {widget.type === 'Bar Chart' ? (
                        <BarChartWidget title={widget.title} />
                    ) : widget.type === 'Pie Chart' ? (
                        <PieChartWidget title={widget.title} />
                    ) : widget.type === 'Scatter Plot' ? (
                        <ScatterPlotWidget title={widget.title} />
                    ) : widget.type === 'Line Chart' ? (
                        <LineChartWidget title={widget.title} />
                    ) : widget.type === 'Area Chart' ? (
                        <AreaChartWidget title={widget.title} />
                    ) : widget.type === 'Table' ? (
                        <DataTableWidget
                            title={widget.title}
                            fontSize={widget.fontSize || 13}
                            headerBgColor={widget.headerBgColor || '#fafafa'}
                        />
                    ) : widget.type === 'KPI' ? (
                        <KPIWidget
                            title={widget.title}
                            value={widget.value || '0'}
                        />
                    ) : (
                        <span className="widget-card-value">{widget.value}</span>
                    )}
                </div>
            </div>
        )
    }

    if (widgets.length === 0) {
        return (
            <div className="empty-state">
                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="3" width="20" height="18" rx="2" />
                    <path d="M2 9h20" />
                    <path d="M6 6h.01" />
                    <path d="M10 6h.01" />
                    <path d="M6 16l3-3 2 2 4-4 3 3" />
                </svg>
                <h2 className="empty-title">Dashboard Not Configured</h2>
                <p className="empty-description">Configure your dashboard to start viewing analytics</p>
                <button
                    className="btn-primary"
                    onClick={() => navigate('/configure')}
                >
                    <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                    </svg>
                    Configure dashboard
                </button>
            </div>
        )
    }

    return (
        <div className="dashboard-view">
            <div className="dashboard-view-header">
                <button
                    className="btn-configure-dashboard"
                    onClick={() => navigate('/configure')}
                >
                    <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                    </svg>
                    Configure dashboard
                </button>
            </div>
            <div className="dashboard-grid">
                {widgets.map(widget => renderWidget(widget))}
            </div>
        </div>
    )
}

export default DashboardView
