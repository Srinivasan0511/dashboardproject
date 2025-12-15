import { useState, useRef } from 'react'

// Drag handle icon component
const DragHandleIcon = () => (
    <svg viewBox="0 0 24 24" fill="#000000ff" className="drag-handle-icon" style={{ color: '#000000ff', width: '16px', height: '16px', opacity: 0.6 }}>
        <circle cx="8" cy="6" r="1.5" />
        <circle cx="14" cy="6" r="1.5" />
        <circle cx="8" cy="12" r="1.5" />
        <circle cx="14" cy="12" r="1.5" />
        <circle cx="8" cy="18" r="1.5" />
        <circle cx="14" cy="18" r="1.5" />
    </svg>
)

// Icon components for widgets
const BarChartIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <rect x="3" y="12" width="4" height="9" rx="1" />
        <rect x="10" y="8" width="4" height="13" rx="1" />
        <rect x="17" y="4" width="4" height="17" rx="1" />
    </svg>
)

const LineChartIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <path d="M3 20L8 14L13 17L21 6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17 6h4v4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)

const PieChartIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v9l6.5 6.5" strokeLinecap="round" />
    </svg>
)

const AreaChartIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <path d="M3 20h18" strokeLinecap="round" />
        <path d="M3 20V10l5 4 4-6 4 4 5-8v16H3z" fill="currentColor" fillOpacity="0.1" />
        <path d="M3 10l5 4 4-6 4 4 5-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)

const ScatterPlotIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <circle cx="6" cy="18" r="2" fill="currentColor" />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
        <circle cx="14" cy="14" r="2" fill="currentColor" />
        <circle cx="18" cy="6" r="2" fill="currentColor" />
        <circle cx="8" cy="6" r="2" fill="currentColor" />
    </svg>
)

const DataTableIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
    </svg>
)



const KpiCardIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="widget-icon">
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M7 12h4M7 15h6" strokeLinecap="round" />
        <circle cx="16" cy="12" r="2" />
    </svg>
)



const widgetIcons = {
    'Bar Chart': BarChartIcon,
    'Line Chart': LineChartIcon,
    'Pie Chart': PieChartIcon,
    'Area Chart': AreaChartIcon,
    'Scatter Plot': ScatterPlotIcon,
    'Table': DataTableIcon,
    'KPI Value': KpiCardIcon,
}

function Sidebar({ onDragStart }) {
    const [expandedCategory, setExpandedCategory] = useState(null)
    const [touchDragData, setTouchDragData] = useState(null)
    const dragPreviewRef = useRef(null)

    const widgetCategories = [
        {
            name: 'Charts',
            widgets: ['Bar Chart', 'Line Chart', 'Pie Chart', 'Area Chart', 'Scatter Plot']
        },
        {
            name: 'Tables',
            widgets: ['Table']
        },
        {
            name: 'KPIs',
            widgets: ['KPI Value']
        }
    ]

    const toggleCategory = (categoryName) => {
        setExpandedCategory(expandedCategory === categoryName ? null : categoryName)
    }

    const handleDragStart = (e, widget) => {
        e.dataTransfer.setData('widget', widget)
        e.dataTransfer.effectAllowed = 'copyMove'
        onDragStart && onDragStart(widget)
    }

    // Touch event handlers for mobile
    const handleTouchStart = (e, widget) => {
        const touch = e.touches[0]
        const element = e.currentTarget
        const rect = element.getBoundingClientRect()

        setTouchDragData({
            widget,
            startX: touch.clientX,
            startY: touch.clientY,
            offsetX: touch.clientX - rect.left,
            offsetY: touch.clientY - rect.top
        })

        // Create drag preview
        const preview = element.cloneNode(true)
        preview.style.position = 'fixed'
        preview.style.pointerEvents = 'none'
        preview.style.zIndex = '10000'
        preview.style.opacity = '0.8'
        preview.style.width = rect.width + 'px'
        preview.style.left = rect.left + 'px'
        preview.style.top = rect.top + 'px'
        preview.style.transition = 'none'
        document.body.appendChild(preview)
        dragPreviewRef.current = preview

        onDragStart && onDragStart(widget)
    }

    const handleTouchMove = (e, widget) => {
        if (!touchDragData || !dragPreviewRef.current) return

        e.preventDefault() // Prevent scrolling while dragging
        const touch = e.touches[0]

        // Update preview position
        dragPreviewRef.current.style.left = (touch.clientX - touchDragData.offsetX) + 'px'
        dragPreviewRef.current.style.top = (touch.clientY - touchDragData.offsetY) + 'px'
    }

    const handleTouchEnd = (e, widget) => {
        if (!touchDragData) return

        const touch = e.changedTouches[0]

        // Remove drag preview
        if (dragPreviewRef.current) {
            dragPreviewRef.current.remove()
            dragPreviewRef.current = null
        }

        // Find the element at touch position
        const elementAtPoint = document.elementFromPoint(touch.clientX, touch.clientY)

        // Dispatch a custom event that GridCanvas can listen to
        if (elementAtPoint) {
            const dropEvent = new CustomEvent('touchWidgetDrop', {
                detail: {
                    widget: touchDragData.widget,
                    clientX: touch.clientX,
                    clientY: touch.clientY
                },
                bubbles: true
            })
            elementAtPoint.dispatchEvent(dropEvent)
        }

        setTouchDragData(null)
    }

    return (
        <div className="sidebar">
            {/* View Data For Section */}
            <div className="sidebar-section">
                <label className="sidebar-label">View Data For</label>
                <select className="dropdown">
                    <option>All time</option>
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                    <option>This year</option>
                </select>
            </div>

            {/* Widget Library Section */}
            <div className="sidebar-section">
                <label className="sidebar-label">Widget library</label>
                <p className="sidebar-sublabel">Drag and drop your canvas</p>

                <div className="widget-accordion">
                    {widgetCategories.map((category) => (
                        <div
                            key={category.name}
                            className={`widget-category ${expandedCategory === category.name ? 'expanded' : ''}`}
                        >
                            <div
                                className="widget-category-header"
                                onClick={() => toggleCategory(category.name)}
                            >
                                {category.name}
                                <svg className="widget-category-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="9 18 15 12 9 6" />
                                </svg>
                            </div>
                            <div className="widget-category-content">
                                {category.widgets.map((widget) => {
                                    const IconComponent = widgetIcons[widget]
                                    return (
                                        <div
                                            key={widget}
                                            className="widget-item"
                                            draggable="true"
                                            onDragStart={(e) => handleDragStart(e, widget)}
                                            onTouchStart={(e) => handleTouchStart(e, widget)}
                                            onTouchMove={(e) => handleTouchMove(e, widget)}
                                            onTouchEnd={(e) => handleTouchEnd(e, widget)}
                                        >
                                            <DragHandleIcon />
                                            {IconComponent && <IconComponent />}
                                            <span>{widget}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Sidebar
