import { useState, useRef, useCallback, useEffect } from 'react'
import BarChartWidget from './widgets/BarChartWidget'
import PieChartWidget from './widgets/PieChartWidget'
import ScatterPlotWidget from './widgets/ScatterPlotWidget'
import DataTableWidget from './widgets/DataTableWidget'
import LineChartWidget from './widgets/LineChartWidget'
import AreaChartWidget from './widgets/AreaChartWidget'
import KPIWidget from './widgets/KPIWidget'

function GridCanvas({ onWidgetsChange }) {
    const COLS = 12
    const ROWS = 20

    const [selectedCells, setSelectedCells] = useState(new Set())
    const [isSelecting, setIsSelecting] = useState(false)
    const [selectionStart, setSelectionStart] = useState(null)
    const [currentSelection, setCurrentSelection] = useState(new Set())
    const [placedWidgets, setPlacedWidgets] = useState([])
    const [dragOverCell, setDragOverCell] = useState(null)
    const [hoveredWidget, setHoveredWidget] = useState(null)
    const [draggingWidget, setDraggingWidget] = useState(null)

    // Touch drag state for mobile
    const [touchDragWidget, setTouchDragWidget] = useState(null)
    const touchDragPreviewRef = useRef(null)


    // Drawer state
    const [showDrawer, setShowDrawer] = useState(false)
    const [selectedWidgetForConfig, setSelectedWidgetForConfig] = useState(null)
    const [activeTab, setActiveTab] = useState('data')
    const [configFormData, setConfigFormData] = useState({
        title: 'Untitled',
        type: 'KPI',
        description: '',
        width: 2,
        height: 2,
        metric: '',
        aggregation: '',
        dataFormat: '',
        decimalPrecision: 0,
        showLegend: true,
        chartData: 'Product',
        timeSpan: 'Duration',
        axisLabels: 'Total amount',
        showDataLabel: false,
        status: 'Status',
        // Table-specific settings
        selectedColumns: ['Order ID', 'Quantity', 'Product'],
        sortBy: 'Ascending',
        pagination: 5,
        applyFilter: false,
        fontSize: 14,
        headerBgColor: '#f0f0f0'
    })

    // Toast notification state
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

    // Delete confirmation modal state
    const [deleteModal, setDeleteModal] = useState({ show: false, widget: null })

    const gridRef = useRef(null)

    // Load widgets from localStorage on mount
    useEffect(() => {
        const savedWidgets = localStorage.getItem('dashboardWidgets')
        if (savedWidgets) {
            try {
                const widgets = JSON.parse(savedWidgets)
                // Convert cells arrays back to Sets
                const widgetsWithSets = widgets.map(w => ({
                    ...w,
                    cells: new Set(w.cells)
                }))
                setPlacedWidgets(widgetsWithSets)
            } catch (e) {
                console.error('Failed to load widgets:', e)
            }
        }
    }, [])

    // Notify parent component when widgets change
    useEffect(() => {
        if (onWidgetsChange) {
            // Convert Sets to arrays for JSON serialization
            const widgetsForSave = placedWidgets.map(w => ({
                ...w,
                cells: Array.from(w.cells)
            }))
            onWidgetsChange(widgetsForSave)
        }
    }, [placedWidgets, onWidgetsChange])

    // Convert cell index to row/col
    const indexToPosition = (index) => ({
        row: Math.floor(index / COLS),
        col: index % COLS
    })

    // Convert row/col to cell index
    const positionToIndex = (row, col) => row * COLS + col

    // Get all cells in rectangle between two positions
    const getCellsInRect = useCallback((start, end) => {
        const cells = new Set()
        const startPos = indexToPosition(start)
        const endPos = indexToPosition(end)

        const minRow = Math.min(startPos.row, endPos.row)
        const maxRow = Math.max(startPos.row, endPos.row)
        const minCol = Math.min(startPos.col, endPos.col)
        const maxCol = Math.max(startPos.col, endPos.col)

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {
                cells.add(positionToIndex(row, col))
            }
        }

        return cells
    }, [])

    // Check if a cell is occupied by any widget
    const isCellOccupied = (cellIndex, excludeWidgetId = null) => {
        return placedWidgets.some(w =>
            w.id !== excludeWidgetId && w.cells.has(cellIndex)
        )
    }

    // Mouse down - start selection
    const handleMouseDown = (index) => {
        // Check if cell has a widget
        if (isCellOccupied(index)) return

        setIsSelecting(true)
        setSelectionStart(index)
        setCurrentSelection(new Set([index]))
        setSelectedCells(new Set())
    }

    // Mouse enter - expand selection
    const handleMouseEnter = (index) => {
        if (!isSelecting || selectionStart === null) return

        const newSelection = getCellsInRect(selectionStart, index)
        setCurrentSelection(newSelection)
    }

    // Mouse up - finalize selection
    const handleMouseUp = () => {
        if (isSelecting && currentSelection.size > 0) {
            setSelectedCells(new Set(currentSelection))
        }
        setIsSelecting(false)
        setSelectionStart(null)
        setCurrentSelection(new Set())
    }

    // Drag over handler for new widgets
    const handleDragOver = (e, index) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        setDragOverCell(index)
    }

    // Drag leave handler
    const handleDragLeave = () => {
        setDragOverCell(null)
    }

    // Calculate cell index from mouse position
    const getCellFromMousePosition = (e) => {
        if (!gridRef.current) return null
        const rect = gridRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        // Account for 4px gap between cells
        const gap = 4
        const cellWidth = (rect.width - (COLS - 1) * gap) / COLS
        const cellHeight = (rect.height - (ROWS - 1) * gap) / ROWS

        const col = Math.floor(x / (cellWidth + gap))
        const row = Math.floor(y / (cellHeight + gap))

        if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
            return positionToIndex(row, col)
        }
        return null
    }

    // Grid-level drag over handler
    const handleGridDragOver = (e) => {
        e.preventDefault()
        // Allow both copy (new widget) and move (existing widget)
        const widgetId = e.dataTransfer.types.includes('widgetid')
        e.dataTransfer.dropEffect = widgetId ? 'move' : 'copy'
        const cellIndex = getCellFromMousePosition(e)
        if (cellIndex !== null) {
            setDragOverCell(cellIndex)
        }
    }

    // Grid-level drop handler
    const handleGridDrop = (e) => {
        e.preventDefault()
        // Try to get cell from mouse position, fallback to dragOverCell or cell 0
        let cellIndex = getCellFromMousePosition(e)
        if (cellIndex === null) {
            cellIndex = dragOverCell !== null ? dragOverCell : 0
        }

        // Inline drop logic to avoid issues
        const widgetType = e.dataTransfer.getData('widget')
        const movingWidgetId = e.dataTransfer.getData('widgetId')

        if (movingWidgetId) {
            // Moving an existing widget
            const widgetId = parseInt(movingWidgetId)
            const widget = placedWidgets.find(w => w.id === widgetId)
            if (widget) {
                const pos = indexToPosition(cellIndex)
                const widgetCells = new Set()
                const width = widget.width || 2
                const height = widget.height || 2

                for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                    for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                        const cellIdx = positionToIndex(r, c)
                        if (!isCellOccupied(cellIdx, widgetId)) {
                            widgetCells.add(cellIdx)
                        }
                    }
                }

                if (widgetCells.size === width * height) {
                    setPlacedWidgets(prev => prev.map(w =>
                        w.id === widgetId
                            ? { ...w, cells: widgetCells, startCell: cellIndex }
                            : w
                    ))
                }
            }
        } else if (widgetType) {
            // Adding a new widget from sidebar
            const pos = indexToPosition(cellIndex)
            const widgetCells = new Set()
            // Set specific sizes for different widget types
            let width = 2
            let height = 2
            if (['Bar Chart', 'Pie Chart', 'Scatter Plot', 'Line Chart', 'Area Chart'].includes(widgetType)) {
                width = 6
                height = 6
            } else if (widgetType === 'Table') {
                width = 6
                height = 8
            }

            for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                    const cellIdx = positionToIndex(r, c)
                    if (!isCellOccupied(cellIdx)) {
                        widgetCells.add(cellIdx)
                    }
                }
            }

            if (widgetCells.size === width * height) {
                setPlacedWidgets(prev => [...prev, {
                    id: Date.now(),
                    type: widgetType,
                    title: widgetType === 'Table' ? 'Pending orders' : 'Untitled',
                    value: '0',
                    cells: widgetCells,
                    startCell: cellIndex,
                    width,
                    height
                }])
            }
        }

        setDragOverCell(null)
        setSelectedCells(new Set())
        setDraggingWidget(null)
    }

    // Drop handler for new widgets from sidebar
    const handleDrop = (e, index) => {
        e.preventDefault()
        const widgetType = e.dataTransfer.getData('widget')
        const movingWidgetId = e.dataTransfer.getData('widgetId')

        if (movingWidgetId) {
            // Moving an existing widget
            const widgetId = parseInt(movingWidgetId)
            const widget = placedWidgets.find(w => w.id === widgetId)
            if (widget) {
                const pos = indexToPosition(index)
                const widgetCells = new Set()

                // Calculate new cells (maintain same size)
                const oldStartPos = indexToPosition(widget.startCell)
                const width = widget.width || 2
                const height = widget.height || 2

                for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                    for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                        const cellIdx = positionToIndex(r, c)
                        if (!isCellOccupied(cellIdx, widgetId)) {
                            widgetCells.add(cellIdx)
                        }
                    }
                }

                if (widgetCells.size === width * height) {
                    setPlacedWidgets(prev => prev.map(w =>
                        w.id === widgetId
                            ? { ...w, cells: widgetCells, startCell: index }
                            : w
                    ))
                }
            }
        } else if (widgetType) {
            // Adding a new widget from sidebar
            const pos = indexToPosition(index)
            const widgetCells = new Set()
            // Set specific sizes for different widget types
            let width = 2
            let height = 2
            if (['Bar Chart', 'Pie Chart', 'Scatter Plot', 'Line Chart', 'Area Chart'].includes(widgetType)) {
                width = 6
                height = 6
            } else if (widgetType === 'Table') {
                width = 6
                height = 8
            }

            for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                    const cellIdx = positionToIndex(r, c)
                    if (!isCellOccupied(cellIdx)) {
                        widgetCells.add(cellIdx)
                    }
                }
            }

            if (widgetCells.size === width * height) {
                setPlacedWidgets(prev => [...prev, {
                    id: Date.now(),
                    type: widgetType,
                    title: widgetType === 'Table' ? 'Pending orders' : 'Untitled',
                    value: '0',
                    cells: widgetCells,
                    startCell: index,
                    width,
                    height
                }])
            }
        }

        setDragOverCell(null)
        setSelectedCells(new Set())
        setDraggingWidget(null)
    }

    // Show toast notification
    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type })
        setTimeout(() => {
            setToast({ show: false, message: '', type: 'success' })
        }, 3000)
    }

    // Hide toast
    const hideToast = () => {
        setToast({ show: false, message: '', type: 'success' })
    }

    // Open delete confirmation modal
    const openDeleteModal = (widget) => {
        setDeleteModal({ show: true, widget })
    }

    // Close delete confirmation modal
    const closeDeleteModal = () => {
        setDeleteModal({ show: false, widget: null })
    }

    // Confirm delete widget
    const confirmDeleteWidget = () => {
        if (deleteModal.widget) {
            setPlacedWidgets(prev => prev.filter(w => w.id !== deleteModal.widget.id))
            showToast('Done! Your widget has been removed')
        }
        closeDeleteModal()
    }

    // Delete widget (now opens confirmation modal)
    const handleDeleteWidget = (widget) => {
        openDeleteModal(widget)
    }

    // Start dragging a widget
    const handleWidgetDragStart = (e, widget) => {
        e.dataTransfer.setData('widgetId', widget.id.toString())
        e.dataTransfer.effectAllowed = 'move'
        setDraggingWidget(widget.id)
    }

    // Touch event handlers for mobile widget dragging
    const handleWidgetTouchStart = (e, widget) => {
        const touch = e.touches[0]
        const element = e.currentTarget
        const rect = element.getBoundingClientRect()

        setTouchDragWidget({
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
        preview.style.height = rect.height + 'px'
        preview.style.left = rect.left + 'px'
        preview.style.top = rect.top + 'px'
        preview.style.transition = 'none'
        document.body.appendChild(preview)
        touchDragPreviewRef.current = preview

        setDraggingWidget(widget.id)
    }

    const handleWidgetTouchMove = (e) => {
        if (!touchDragWidget || !touchDragPreviewRef.current) return

        e.preventDefault()
        const touch = e.touches[0]

        // Update preview position
        touchDragPreviewRef.current.style.left = (touch.clientX - touchDragWidget.offsetX) + 'px'
        touchDragPreviewRef.current.style.top = (touch.clientY - touchDragWidget.offsetY) + 'px'

        // Calculate which cell is under the touch
        const cellIndex = getCellFromMousePosition({ clientX: touch.clientX, clientY: touch.clientY })
        if (cellIndex !== null) {
            setDragOverCell(cellIndex)
        }
    }

    const handleWidgetTouchEnd = (e) => {
        if (!touchDragWidget) return

        const touch = e.changedTouches[0]

        // Remove drag preview
        if (touchDragPreviewRef.current) {
            touchDragPreviewRef.current.remove()
            touchDragPreviewRef.current = null
        }

        // Get the cell index where widget should be dropped
        const cellIndex = getCellFromMousePosition({ clientX: touch.clientX, clientY: touch.clientY })

        if (cellIndex !== null) {
            // Move the widget to new position
            const widget = touchDragWidget.widget
            const pos = indexToPosition(cellIndex)
            const widgetCells = new Set()
            const width = widget.width || 2
            const height = widget.height || 2

            for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                    const cellIdx = positionToIndex(r, c)
                    if (!isCellOccupied(cellIdx, widget.id)) {
                        widgetCells.add(cellIdx)
                    }
                }
            }

            if (widgetCells.size === width * height) {
                setPlacedWidgets(prev => prev.map(w =>
                    w.id === widget.id
                        ? { ...w, cells: widgetCells, startCell: cellIndex }
                        : w
                ))
            }
        }

        setTouchDragWidget(null)
        setDragOverCell(null)
        setDraggingWidget(null)
    }

    // Listen for touch drop events from Sidebar
    useEffect(() => {
        const handleTouchWidgetDrop = (e) => {
            const { widget: widgetType, clientX, clientY } = e.detail

            // Get cell index from touch position
            const cellIndex = getCellFromMousePosition({ clientX, clientY })

            if (cellIndex !== null) {
                const pos = indexToPosition(cellIndex)
                const widgetCells = new Set()
                let width = 2
                let height = 2

                if (['Bar Chart', 'Pie Chart', 'Scatter Plot', 'Line Chart', 'Area Chart'].includes(widgetType)) {
                    width = 6
                    height = 6
                } else if (widgetType === 'Table') {
                    width = 6
                    height = 8
                }

                for (let r = pos.row; r < Math.min(pos.row + height, ROWS); r++) {
                    for (let c = pos.col; c < Math.min(pos.col + width, COLS); c++) {
                        const cellIdx = positionToIndex(r, c)
                        if (!isCellOccupied(cellIdx)) {
                            widgetCells.add(cellIdx)
                        }
                    }
                }

                if (widgetCells.size === width * height) {
                    setPlacedWidgets(prev => [...prev, {
                        id: Date.now(),
                        type: widgetType,
                        title: widgetType === 'Table' ? 'Pending orders' : 'Untitled',
                        value: '0',
                        cells: widgetCells,
                        startCell: cellIndex,
                        width,
                        height
                    }])
                }
            }
        }

        if (gridRef.current) {
            gridRef.current.addEventListener('touchWidgetDrop', handleTouchWidgetDrop)
        }

        return () => {
            if (gridRef.current) {
                gridRef.current.removeEventListener('touchWidgetDrop', handleTouchWidgetDrop)
            }
        }
    }, [placedWidgets])


    // Get cell class names
    const getCellClassName = (index) => {
        const classes = ['grid-cell']

        if (currentSelection.has(index)) {
            classes.push('selecting')
        }
        if (selectedCells.has(index)) {
            classes.push('selected')
        }
        if (dragOverCell === index) {
            classes.push('drop-target')
        }

        return classes.join(' ')
    }

    // Open settings drawer
    const handleOpenSettings = (e, widget) => {
        e.stopPropagation()
        setSelectedWidgetForConfig(widget)
        setActiveTab('data')
        setConfigFormData({
            title: widget.title || 'Untitled',
            type: widget.type || 'KPI',
            description: widget.description || '',
            width: widget.width || 2,
            height: widget.height || 2,
            metric: widget.metric || '',
            aggregation: widget.aggregation || '',
            dataFormat: widget.dataFormat || '',
            decimalPrecision: widget.decimalPrecision || 0,
            showLegend: widget.showLegend !== undefined ? widget.showLegend : true,
            chartData: widget.chartData || 'Product',
            timeSpan: widget.timeSpan || 'Duration',
            axisLabels: widget.axisLabels || 'Total amount',
            showDataLabel: widget.showDataLabel !== undefined ? widget.showDataLabel : false,
            status: widget.status || 'Status',
            // Table-specific settings
            selectedColumns: widget.selectedColumns || ['Order ID', 'Quantity', 'Product'],
            sortBy: widget.sortBy || 'Ascending',
            pagination: widget.pagination || 5,
            applyFilter: widget.applyFilter || false,
            fontSize: widget.fontSize || 14,
            headerBgColor: widget.headerBgColor || '#f0f0f0'
        })
        setShowDrawer(true)
    }

    // Close drawer
    const handleCloseDrawer = () => {
        setShowDrawer(false)
        setSelectedWidgetForConfig(null)
    }

    // Handle form input change
    const handleFormChange = (field, value) => {
        setConfigFormData(prev => ({ ...prev, [field]: value }))
    }

    // Save widget configuration
    const handleSaveConfig = () => {
        if (selectedWidgetForConfig) {
            setPlacedWidgets(prev => prev.map(w =>
                w.id === selectedWidgetForConfig.id
                    ? { ...w, ...configFormData }
                    : w
            ))
            showToast('All set! Your new widget have been added successfully!')
        }
        handleCloseDrawer()
    }

    // Render widget card
    const renderWidgetCard = (widget) => {
        const pos = indexToPosition(widget.startCell)
        const isHovered = hoveredWidget === widget.id
        const isDragging = draggingWidget === widget.id

        return (
            <div
                key={widget.id}
                className={`widget-card ${isHovered ? 'hovered' : ''} ${isDragging ? 'dragging' : ''}`}
                style={{
                    gridColumn: `${pos.col + 1} / span ${widget.width}`,
                    gridRow: `${pos.row + 1} / span ${widget.height}`,
                }}
                draggable="true"
                onDragStart={(e) => handleWidgetDragStart(e, widget)}
                onDragEnd={() => setDraggingWidget(null)}
                onTouchStart={(e) => handleWidgetTouchStart(e, widget)}
                onTouchMove={(e) => handleWidgetTouchMove(e)}
                onTouchEnd={(e) => handleWidgetTouchEnd(e)}
                onMouseEnter={() => setHoveredWidget(widget.id)}
                onMouseLeave={() => setHoveredWidget(null)}
            >
                <div className="widget-card-header">
                    <span className="widget-card-title">{widget.title}</span>
                    <div className="widget-card-actions">
                        <button
                            className="widget-action-btn delete-btn"
                            onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteWidget(widget)
                            }}
                            title="Delete"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18" />
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </button>
                        <button
                            className="widget-action-btn settings-btn"
                            onClick={(e) => handleOpenSettings(e, widget)}
                            title="Settings"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div
                    className="widget-card-body"
                >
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

    // Render cells (only empty ones)
    const cells = []
    for (let i = 0; i < COLS * ROWS; i++) {
        // Skip cells that are part of a widget
        const isPartOfWidget = placedWidgets.some(w => w.cells.has(i))
        if (isPartOfWidget) continue

        cells.push(
            <div
                key={i}
                className={getCellClassName(i)}
                style={{
                    gridColumn: `${(i % COLS) + 1}`,
                    gridRow: `${Math.floor(i / COLS) + 1}`
                }}
                onMouseDown={() => handleMouseDown(i)}
                onMouseEnter={() => handleMouseEnter(i)}
                onMouseUp={handleMouseUp}
                onDragOver={(e) => handleDragOver(e, i)}
                onDragLeave={handleDragLeave}
            />
        )
    }

    return (
        <>
            <div className="grid-container" onMouseLeave={handleMouseUp}>
                <div
                    ref={gridRef}
                    className="grid-canvas"
                    onMouseUp={handleMouseUp}
                    onDragOver={handleGridDragOver}
                    onDrop={handleGridDrop}
                >
                    {cells}
                    {placedWidgets.map(widget => renderWidgetCard(widget))}
                </div>
            </div>

            {/* Widget Configuration Drawer */}
            {showDrawer && (
                <div className="drawer-overlay" onClick={handleCloseDrawer}>
                    <div className="drawer drawer-right" onClick={(e) => e.stopPropagation()}>
                        <div className="drawer-header">
                            <button className="drawer-close-btn" onClick={handleCloseDrawer}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                            <h3 className="drawer-title">Widget configuration</h3>
                        </div>
                        <div className="drawer-body">
                            {/* Tab navigation for Table widget */}
                            {configFormData.type === 'Table' && (
                                <div className="tab-navigation">
                                    <button
                                        className={`tab-button ${activeTab === 'data' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('data')}
                                    >
                                        Data
                                    </button>
                                    <button
                                        className={`tab-button ${activeTab === 'styling' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('styling')}
                                    >
                                        Styling
                                    </button>
                                </div>
                            )}

                            {/* Show tabs only for Table widget */}
                            {configFormData.type === 'Table' ? (
                                <>
                                    {activeTab === 'data' && (
                                        <>
                                            <div className="form-group">
                                                <label className="form-label">Widget title <span className="required">*</span></label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={configFormData.title}
                                                    onChange={(e) => handleFormChange('title', e.target.value)}
                                                    placeholder="Untitled"
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">Widget type <span className="required">*</span></label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.type}
                                                    onChange={(e) => handleFormChange('type', e.target.value)}
                                                >
                                                    <option value="KPI">KPI</option>
                                                    <option value="Bar Chart">Bar Chart</option>
                                                    <option value="Line Chart">Line Chart</option>
                                                    <option value="Pie Chart">Pie Chart</option>
                                                    <option value="Area Chart">Area Chart</option>
                                                    <option value="Scatter Plot">Scatter Plot</option>
                                                    <option value="Table">Table</option>
                                                </select>
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">Description</label>
                                                <textarea
                                                    className="form-textarea"
                                                    value={configFormData.description}
                                                    onChange={(e) => handleFormChange('description', e.target.value)}
                                                    placeholder="Description"
                                                    rows={3}
                                                />
                                            </div>

                                            <div className="form-section">
                                                <h4 className="form-section-title">Widget size</h4>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label className="form-label">Width (Columns) <span className="required">*</span></label>
                                                        <input
                                                            type="number"
                                                            className="form-input"
                                                            value={configFormData.width}
                                                            onChange={(e) => handleFormChange('width', parseInt(e.target.value) || 1)}
                                                            min={1}
                                                            max={12}
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label className="form-label">Height (Rows) <span className="required">*</span></label>
                                                        <input
                                                            type="number"
                                                            className="form-input"
                                                            value={configFormData.height}
                                                            onChange={(e) => handleFormChange('height', parseInt(e.target.value) || 1)}
                                                            min={1}
                                                            max={20}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="form-section">
                                                <h4 className="form-section-title">Data setting</h4>
                                                <div className="form-group">
                                                    <label className="form-label">Choose columns <span className="required">*</span></label>
                                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                                                        {['Order ID', 'Quantity', 'Product'].map(col => (
                                                            <div
                                                                key={col}
                                                                onClick={() => {
                                                                    const newColumns = configFormData.selectedColumns.includes(col)
                                                                        ? configFormData.selectedColumns.filter(c => c !== col)
                                                                        : [...configFormData.selectedColumns, col]
                                                                    handleFormChange('selectedColumns', newColumns)
                                                                }}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    borderRadius: '16px',
                                                                    fontSize: '13px',
                                                                    cursor: 'pointer',
                                                                    backgroundColor: configFormData.selectedColumns.includes(col) ? '#5dd39e' : '#e9ecef',
                                                                    color: configFormData.selectedColumns.includes(col) ? 'white' : '#666',
                                                                    fontWeight: '500',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '6px',
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                {col}
                                                                {configFormData.selectedColumns.includes(col) && (
                                                                    <span style={{ fontSize: '16px', lineHeight: '1' }}>×</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label">Sort by</label>
                                                    <select
                                                        className="form-select"
                                                        value={configFormData.sortBy}
                                                        onChange={(e) => handleFormChange('sortBy', e.target.value)}
                                                    >
                                                        <option value="Ascending">Ascending</option>
                                                        <option value="Descending">Descending</option>
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label">Pagination</label>
                                                    <input
                                                        type="number"
                                                        className="form-input"
                                                        value={configFormData.pagination}
                                                        onChange={(e) => handleFormChange('pagination', parseInt(e.target.value) || 5)}
                                                        min={1}
                                                    />
                                                </div>

                                                <div className="form-group">
                                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                        <input
                                                            type="checkbox"
                                                            checked={configFormData.applyFilter}
                                                            onChange={(e) => handleFormChange('applyFilter', e.target.checked)}
                                                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                        />
                                                        <span className="form-label" style={{ margin: 0 }}>Apply filter</span>
                                                    </label>
                                                </div>

                                                <div className="form-group">
                                                    <select className="form-select" defaultValue="">
                                                        <option value="">Choose attribute</option>
                                                        <option value="orderId">Order ID</option>
                                                        <option value="quantity">Quantity</option>
                                                        <option value="product">Product</option>
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <select className="form-select" defaultValue="">
                                                        <option value="">Operator</option>
                                                        <option value="equals">Equals</option>
                                                        <option value="contains">Contains</option>
                                                        <option value="greaterThan">Greater than</option>
                                                        <option value="lessThan">Less than</option>
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <input
                                                        type="text"
                                                        className="form-input"
                                                        placeholder="Value"
                                                    />
                                                </div>

                                                <button
                                                    style={{
                                                        color: '#5dd39e',
                                                        background: 'none',
                                                        border: 'none',
                                                        padding: '8px 0',
                                                        cursor: 'pointer',
                                                        fontSize: '14px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px'
                                                    }}
                                                >
                                                    + Add filter
                                                </button>
                                            </div>
                                        </>
                                    )}

                                    {activeTab === 'styling' && (
                                        <>
                                            <div className="form-group">
                                                <label className="form-label">Font size</label>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <input
                                                        type="number"
                                                        className="form-input"
                                                        value={configFormData.fontSize}
                                                        onChange={(e) => handleFormChange('fontSize', parseInt(e.target.value) || 14)}
                                                        min={10}
                                                        max={24}
                                                        style={{ flex: 1 }}
                                                    />
                                                    <span style={{ fontSize: '14px', color: '#666' }}>px</span>
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label className="form-label">Header background</label>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <input
                                                        type="color"
                                                        value={configFormData.headerBgColor}
                                                        onChange={(e) => handleFormChange('headerBgColor', e.target.value)}
                                                        style={{
                                                            width: '48px',
                                                            height: '38px',
                                                            border: '1px solid #e0e0e0',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer'
                                                        }}
                                                    />
                                                    <input
                                                        type="text"
                                                        className="form-input"
                                                        value={configFormData.headerBgColor}
                                                        onChange={(e) => handleFormChange('headerBgColor', e.target.value)}
                                                        placeholder="#f0f0f0"
                                                        style={{ flex: 1, fontFamily: 'monospace' }}
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </>
                            ) : (
                                <>
                                    {/* Original form for other widget types */}
                                    <div className="form-group">
                                        <label className="form-label">Widget title <span className="required">*</span></label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={configFormData.title}
                                            onChange={(e) => handleFormChange('title', e.target.value)}
                                            placeholder="Untitled"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Widget type <span className="required">*</span></label>
                                        <select
                                            className="form-select"
                                            value={configFormData.type}
                                            onChange={(e) => handleFormChange('type', e.target.value)}
                                        >
                                            <option value="KPI">KPI</option>
                                            <option value="Bar Chart">Bar Chart</option>
                                            <option value="Line Chart">Line Chart</option>
                                            <option value="Pie Chart">Pie Chart</option>
                                            <option value="Area Chart">Area Chart</option>
                                            <option value="Scatter Plot">Scatter Plot</option>
                                            <option value="Table">Table</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className="form-textarea"
                                            value={configFormData.description}
                                            onChange={(e) => handleFormChange('description', e.target.value)}
                                            placeholder="Description"
                                            rows={3}
                                        />
                                    </div>

                                    <div className="form-section">
                                        <h4 className="form-section-title">Widget size</h4>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label className="form-label">Width (Columns) <span className="required">*</span></label>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={configFormData.width}
                                                    onChange={(e) => handleFormChange('width', parseInt(e.target.value) || 1)}
                                                    min={1}
                                                    max={12}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Height (Rows) <span className="required">*</span></label>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={configFormData.height}
                                                    onChange={(e) => handleFormChange('height', parseInt(e.target.value) || 1)}
                                                    min={1}
                                                    max={20}
                                                />
                                            </div>
                                        </div>
                                    </div>


                                    {configFormData.type === 'Pie Chart' ? (
                                        <div className="form-section">
                                            <h4 className="form-section-title">Data setting</h4>
                                            <div className="form-group">
                                                <label className="form-label">Choose chart data *</label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.chartData}
                                                    onChange={(e) => handleFormChange('chartData', e.target.value)}
                                                >
                                                    <option value="Product">Product</option>
                                                    <option value="Revenue">Revenue</option>
                                                    <option value="Orders">Orders</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={configFormData.showLegend}
                                                        onChange={(e) => handleFormChange('showLegend', e.target.checked)}
                                                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                    />
                                                    <span className="form-label" style={{ margin: 0 }}>Show legend</span>
                                                </label>
                                            </div>
                                        </div>
                                    ) : configFormData.type === 'Line Chart' || configFormData.type === 'Area Chart' ? (
                                        <div className="form-section">
                                            <h4 className="form-section-title">Data setting</h4>
                                            <div className="form-group">
                                                <label className="form-label">Time span *</label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.timeSpan}
                                                    onChange={(e) => handleFormChange('timeSpan', e.target.value)}
                                                >
                                                    <option value="Duration">Duration</option>
                                                    <option value="Last 7 days">Last 7 days</option>
                                                    <option value="Last 30 days">Last 30 days</option>
                                                    <option value="Last 90 days">Last 90 days</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Axis labels *</label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.axisLabels}
                                                    onChange={(e) => handleFormChange('axisLabels', e.target.value)}
                                                >
                                                    <option value="Total amount">Total amount</option>
                                                    <option value="Quantity">Quantity</option>
                                                    <option value="Revenue">Revenue</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={configFormData.showDataLabel}
                                                        onChange={(e) => handleFormChange('showDataLabel', e.target.checked)}
                                                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                    />
                                                    <span className="form-label" style={{ margin: 0 }}>Show data label</span>
                                                </label>
                                            </div>
                                        </div>
                                    ) : configFormData.type === 'Bar Chart' ? (
                                        <div className="form-section">
                                            <h4 className="form-section-title">Data setting</h4>
                                            <div className="form-group">
                                                <label className="form-label">Status *</label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.status}
                                                    onChange={(e) => handleFormChange('status', e.target.value)}
                                                >
                                                    <option value="Status">Status</option>
                                                    <option value="Active">Active</option>
                                                    <option value="Pending">Pending</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Axis labels *</label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.axisLabels}
                                                    onChange={(e) => handleFormChange('axisLabels', e.target.value)}
                                                >
                                                    <option value="Total amount">Total amount</option>
                                                    <option value="Quantity">Quantity</option>
                                                    <option value="Revenue">Revenue</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={configFormData.showDataLabel}
                                                        onChange={(e) => handleFormChange('showDataLabel', e.target.checked)}
                                                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                    />
                                                    <span className="form-label" style={{ margin: 0 }}>Show data label</span>
                                                </label>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="form-section">
                                            <h4 className="form-section-title">Data setting</h4>
                                            <div className="form-group">
                                                <label className="form-label">Select metric <span className="required">*</span></label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.metric}
                                                    onChange={(e) => handleFormChange('metric', e.target.value)}
                                                >
                                                    <option value="">Select metric</option>
                                                    <option value="Total Orders">Total Orders</option>
                                                    <option value="Revenue">Revenue</option>
                                                    <option value="Average Order Value">Average Order Value</option>
                                                    <option value="Customer Count">Customer Count</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Aggregation <span className="required">*</span></label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.aggregation}
                                                    onChange={(e) => handleFormChange('aggregation', e.target.value)}
                                                >
                                                    <option value="">Aggregation</option>
                                                    <option value="Sum">Sum</option>
                                                    <option value="Average">Average</option>
                                                    <option value="Count">Count</option>
                                                    <option value="Min">Min</option>
                                                    <option value="Max">Max</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Data format <span className="required">*</span></label>
                                                <select
                                                    className="form-select"
                                                    value={configFormData.dataFormat}
                                                    onChange={(e) => handleFormChange('dataFormat', e.target.value)}
                                                >
                                                    <option value="">Data format</option>
                                                    <option value="Number">Number</option>
                                                    <option value="Currency">Currency</option>
                                                    <option value="Percentage">Percentage</option>
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Decimal Precision <span className="required">*</span></label>
                                                <input
                                                    type="number"
                                                    className="form-input"
                                                    value={configFormData.decimalPrecision}
                                                    onChange={(e) => handleFormChange('decimalPrecision', parseInt(e.target.value) || 0)}
                                                    min={0}
                                                    max={10}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        <div className="drawer-footer">
                            <button className="btn-cancel" onClick={handleCloseDrawer}>Cancel</button>
                            <button className="btn-save" onClick={handleSaveConfig}>Add</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast.show && (
                <div className="toast-container">
                    <div className={`toast toast-${toast.type}`}>
                        <div className="toast-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6L9 17l-5-5" />
                            </svg>
                        </div>
                        <span className="toast-message">{toast.message}</span>
                        <button className="toast-close" onClick={hideToast}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModal.show && (
                <div className="modal-overlay" onClick={closeDeleteModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Delete</h3>
                            <button className="modal-close-btn" onClick={closeDeleteModal}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to delete the <strong>{deleteModal.widget?.title || 'Untitled'}</strong> widget?</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={closeDeleteModal}>Cancel</button>
                            <button className="btn-delete" onClick={confirmDeleteWidget}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default GridCanvas

