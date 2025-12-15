import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardView from '../components/DashboardView'

function CustomerOrders() {
    const navigate = useNavigate()

    // Tab state
    const [activeTab, setActiveTab] = useState('dashboard')


    // Orders data
    const [orders, setOrders] = useState([])
    const [isInitialLoad, setIsInitialLoad] = useState(true)

    // Load orders from localStorage on mount
    useEffect(() => {
        const savedOrders = localStorage.getItem('customerOrders')
        if (savedOrders) {
            try {
                const parsedOrders = JSON.parse(savedOrders)
                setOrders(parsedOrders)
            } catch (e) {
                console.error('Failed to load orders:', e)
            }
        }
        setIsInitialLoad(false)
    }, [])

    // Save orders to localStorage whenever they change (after initial load)
    useEffect(() => {
        if (!isInitialLoad) {
            localStorage.setItem('customerOrders', JSON.stringify(orders))
        }
    }, [orders, isInitialLoad])


    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [editingOrder, setEditingOrder] = useState(null)

    // Form data
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        streetAddress: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
        product: '',
        quantity: 1,
        unitPrice: 0,
        totalAmount: 0,
        status: '',
        createdBy: ''
    })

    // Validation errors
    const [errors, setErrors] = useState({})

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

    // Action menu state
    const [activeActionMenu, setActiveActionMenu] = useState(null)

    // Product prices
    const productPrices = {
        'Fiber Internet 300 Mbps': 90.00,
        'Fiber Internet 500 Mbps': 120.00,
        'Fiber Internet 1 Gbps': 150.00,
        'Basic TV Package': 45.00,
        'Premium TV Package': 85.00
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

    // Generate IDs
    const generateCustomerId = () => {
        const num = orders.length + 1
        return `CUST-${String(num).padStart(4, '0')}`
    }

    const generateOrderId = () => {
        const num = orders.length + 1
        return `ORD - ${String(num).padStart(4, '0')}`
    }

    // Reset form
    const resetForm = () => {
        setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            streetAddress: '',
            city: '',
            stateProvince: '',
            postalCode: '',
            country: '',
            product: '',
            quantity: 1,
            unitPrice: 0,
            totalAmount: 0,
            status: '',
            createdBy: ''
        })
        setErrors({})
    }

    // Open create modal
    const openCreateModal = () => {
        resetForm()
        setEditingOrder(null)
        setShowModal(true)
    }

    // Open edit modal
    const openEditModal = (order) => {
        setFormData({
            firstName: order.firstName,
            lastName: order.lastName,
            email: order.email,
            phone: order.phone,
            streetAddress: order.streetAddress,
            city: order.city,
            stateProvince: order.stateProvince,
            postalCode: order.postalCode,
            country: order.country,
            product: order.product,
            quantity: order.quantity,
            unitPrice: order.unitPrice,
            totalAmount: order.totalAmount,
            status: order.status,
            createdBy: order.createdBy
        })
        setEditingOrder(order)
        setShowModal(true)
        setActiveActionMenu(null)
    }

    // Close modal
    const closeModal = () => {
        setShowModal(false)
        setEditingOrder(null)
        resetForm()
    }

    // Handle form change
    const handleFormChange = (field, value) => {
        const newFormData = { ...formData, [field]: value }

        // Auto-calculate prices when product or quantity changes
        if (field === 'product') {
            const price = productPrices[value] || 0
            newFormData.unitPrice = price
            newFormData.totalAmount = price * newFormData.quantity
        } else if (field === 'quantity') {
            newFormData.totalAmount = newFormData.unitPrice * value
        }

        setFormData(newFormData)

        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: false }))
        }
    }

    // Validate form
    const validateForm = () => {
        const newErrors = {}
        const requiredFields = [
            'firstName', 'lastName', 'email', 'phone', 'streetAddress',
            'city', 'stateProvince', 'postalCode', 'country',
            'product', 'status', 'createdBy'
        ]

        requiredFields.forEach(field => {
            if (!formData[field] || formData[field].toString().trim() === '') {
                newErrors[field] = true
            }
        })

        // Additional email validation
        if (formData.email && !formData.email.includes('@')) {
            newErrors.email = 'invalid'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // Submit form
    const handleSubmit = () => {
        if (!validateForm()) return

        const now = new Date()
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

        if (editingOrder) {
            // Update existing order
            setOrders(prev => prev.map(order =>
                order.id === editingOrder.id
                    ? { ...order, ...formData, updatedAt: dateStr }
                    : order
            ))
            showToast('Order edited successfully')
        } else {
            // Create new order
            const newOrder = {
                id: Date.now(),
                customerId: generateCustomerId(),
                orderId: generateOrderId(),
                orderDate: dateStr,
                ...formData
            }
            setOrders(prev => [...prev, newOrder])
            showToast(`Nice work! Your new order "${newOrder.orderId}" is now in the list!`)
        }

        closeModal()
    }

    // Delete order
    const deleteOrder = (orderId) => {
        setOrders(prev => prev.filter(order => order.id !== orderId))
        setActiveActionMenu(null)
        showToast('Order deleted successfully')
    }

    // Toggle action menu
    const toggleActionMenu = (orderId) => {
        setActiveActionMenu(activeActionMenu === orderId ? null : orderId)
    }

    // Close action menu when clicking outside
    const handleClickOutside = () => {
        if (activeActionMenu) {
            setActiveActionMenu(null)
        }
    }

    return (
        <div className="card" onClick={handleClickOutside}>
            {/* Header */}
            <div className="page-header">
                <h1 className="page-title">Customer Orders</h1>
                <p className="page-subtitle">View and manage customer orders and details</p>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <div
                    className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                    onClick={() => setActiveTab('dashboard')}
                >
                    <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M3 9h18" />
                        <path d="M9 21V9" />
                    </svg>
                    Dashboard
                </div>
                <div
                    className={`tab ${activeTab === 'table' ? 'active' : ''}`}
                    onClick={() => setActiveTab('table')}
                >
                    <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M3 9h18" />
                        <path d="M3 15h18" />
                        <path d="M9 3v18" />
                        <path d="M15 3v18" />
                    </svg>
                    Table
                </div>
            </div>

            {/* Dashboard Tab Content */}
            {activeTab === 'dashboard' && (
                <DashboardView />
            )}

            {/* Table Tab Content */}
            {activeTab === 'table' && (
                <>
                    {orders.length === 0 ? (
                        // Empty State
                        <div className="empty-state">
                            <svg className="empty-icon table-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <path d="M3 9h18" />
                                <path d="M3 15h18" />
                                <path d="M9 3v18" />
                                <path d="M15 3v18" />
                            </svg>
                            <h2 className="empty-title">No Orders Yet</h2>
                            <p className="empty-description">Click Create Order and enter your order information</p>
                            <button className="btn-create-order" onClick={openCreateModal}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 8v8M8 12h8" />
                                </svg>
                                Create order
                            </button>
                        </div>
                    ) : (
                        // Table with data
                        <div className="order-table-container">
                            <div className="order-table-header">
                                <div className="search-box">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" />
                                        <path d="M21 21l-4.35-4.35" />
                                    </svg>
                                    <input type="text" placeholder="Search" className="search-input" />
                                </div>
                                <button className="btn-create-order" onClick={openCreateModal}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 8v8M8 12h8" />
                                    </svg>
                                    Create order
                                </button>
                            </div>

                            <table className="order-table">
                                <thead>
                                    <tr>
                                        <th>S.no</th>
                                        <th>Customer ID</th>
                                        <th>Customer name</th>
                                        <th>Email id</th>
                                        <th>Phone number</th>
                                        <th>Address</th>
                                        <th>Order ID</th>
                                        <th>Order date</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order, index) => (
                                        <tr key={order.id}>
                                            <td>{index + 1}</td>
                                            <td>{order.customerId}</td>
                                            <td>{order.firstName} {order.lastName}</td>
                                            <td>{order.email}</td>
                                            <td>{order.phone}</td>
                                            <td>{order.streetAddress}, {order.city}, {order.stateProvince}, {order.postalCode}, {order.country}</td>
                                            <td>{order.orderId}</td>
                                            <td>{order.orderDate}</td>
                                            <td className="action-cell">
                                                <button
                                                    className="action-menu-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        toggleActionMenu(order.id)
                                                    }}
                                                >
                                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                                        <circle cx="12" cy="5" r="2" />
                                                        <circle cx="12" cy="12" r="2" />
                                                        <circle cx="12" cy="19" r="2" />
                                                    </svg>
                                                </button>
                                                {activeActionMenu === order.id && (
                                                    <div className="action-dropdown" onClick={(e) => e.stopPropagation()}>
                                                        <button onClick={() => openEditModal(order)}>
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                            </svg>
                                                            Edit
                                                        </button>
                                                        <button onClick={() => deleteOrder(order.id)}>
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                                            </svg>
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {/* Create/Edit Order Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="order-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">{editingOrder ? 'Edit order' : 'Create order'}</h3>
                            <button className="modal-close-btn" onClick={closeModal}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Customer Information */}
                            <div className="form-section">
                                <h4 className="form-section-title">Customer Information</h4>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">
                                            First name <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-input ${errors.firstName ? 'form-error' : ''}`}
                                            value={formData.firstName}
                                            onChange={(e) => handleFormChange('firstName', e.target.value)}
                                            placeholder="First name"
                                        />
                                        {errors.firstName && <span className="error-text">Please fill this field</span>}
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Email id <span className="required">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            className={`form-input ${errors.email ? 'form-error' : ''}`}
                                            value={formData.email}
                                            onChange={(e) => handleFormChange('email', e.target.value)}
                                            placeholder="Email id"
                                        />
                                        {errors.email && (
                                            <span className="error-text">
                                                {errors.email === 'invalid' ? 'Please enter a valid email with @ symbol' : 'Please fill this field'}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Last name <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-input ${errors.lastName ? 'form-error' : ''}`}
                                            value={formData.lastName}
                                            onChange={(e) => handleFormChange('lastName', e.target.value)}
                                            placeholder="Last name"
                                        />
                                        {errors.lastName && <span className="error-text">Please fill this field</span>}
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Phone number <span className="required">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            className={`form-input ${errors.phone ? 'form-error' : ''}`}
                                            value={formData.phone}
                                            onChange={(e) => handleFormChange('phone', e.target.value)}
                                            placeholder="Phone number"
                                        />
                                        {errors.phone && <span className="error-text">Please fill this field</span>}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="floating-label">
                                        Street Address <span className="required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={`form-input ${errors.streetAddress ? 'form-error' : ''}`}
                                        value={formData.streetAddress}
                                        onChange={(e) => handleFormChange('streetAddress', e.target.value)}
                                        placeholder="Street Address"
                                    />
                                    {errors.streetAddress && <span className="error-text">Please fill this field</span>}
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">
                                            City <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-input ${errors.city ? 'form-error' : ''}`}
                                            value={formData.city}
                                            onChange={(e) => handleFormChange('city', e.target.value)}
                                            placeholder="City"
                                        />
                                        {errors.city && <span className="error-text">Please fill this field</span>}
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            State / Province <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-input ${errors.stateProvince ? 'form-error' : ''}`}
                                            value={formData.stateProvince}
                                            onChange={(e) => handleFormChange('stateProvince', e.target.value)}
                                            placeholder="State / Province"
                                        />
                                        {errors.stateProvince && <span className="error-text">Please fill this field</span>}
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Postal code <span className="required">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            className={`form-input ${errors.postalCode ? 'form-error' : ''}`}
                                            value={formData.postalCode}
                                            onChange={(e) => handleFormChange('postalCode', e.target.value)}
                                            placeholder="Postal code"
                                        />
                                        {errors.postalCode && <span className="error-text">Please fill this field</span>}
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Country <span className="required">*</span>
                                        </label>
                                        <select
                                            className={`form-select ${errors.country ? 'form-error' : ''}`}
                                            value={formData.country}
                                            onChange={(e) => handleFormChange('country', e.target.value)}
                                        >
                                            <option value="">Select Country</option>
                                            <option value="India">India</option>
                                            <option value="Canada">Canada</option>
                                            <option value="USA">USA</option>
                                            <option value="UK">UK</option>
                                            <option value="Australia">Australia</option>

                                        </select>
                                        {errors.country && <span className="error-text">Please fill this field</span>}
                                    </div>
                                </div>
                            </div>

                            {/* Order Information */}
                            <div className="form-section">
                                <h4 className="form-section-title">Order Information</h4>

                                <div className="form-group">
                                    <label className="floating-label">
                                        Choose product <span className="required">*</span>
                                    </label>
                                    <select
                                        className={`form-select ${errors.product ? 'form-error' : ''}`}
                                        value={formData.product}
                                        onChange={(e) => handleFormChange('product', e.target.value)}
                                    >
                                        <option value="">Choose product</option>
                                        {Object.keys(productPrices).map(product => (
                                            <option key={product} value={product}>{product}</option>
                                        ))}
                                    </select>
                                    {errors.product && <span className="error-text">Please fill this field</span>}
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">Quantity</label>
                                        <select
                                            className="form-select"
                                            value={formData.quantity}
                                            onChange={(e) => handleFormChange('quantity', parseInt(e.target.value))}
                                        >
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(q => (
                                                <option key={q} value={q}>{q}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Unit price <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={`$ ${formData.unitPrice.toFixed(2)}`}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Total amount <span className="required">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={`$ ${formData.totalAmount.toFixed(2)}`}
                                            readOnly
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="floating-label">
                                            Status <span className="required">*</span>
                                        </label>
                                        <select
                                            className={`form-select ${errors.status ? 'form-error' : ''}`}
                                            value={formData.status}
                                            onChange={(e) => handleFormChange('status', e.target.value)}
                                        >
                                            <option value="">Select Status</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Processing">Processing</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                        {errors.status && <span className="error-text">Please fill this field</span>}
                                    </div>
                                </div>

                                <div className="form-group" style={{ maxWidth: '48%' }}>
                                    <label className="floating-label">
                                        Created by <span className="required">*</span>
                                    </label>
                                    <select
                                        className={`form-select ${errors.createdBy ? 'form-error' : ''}`}
                                        value={formData.createdBy}
                                        onChange={(e) => handleFormChange('createdBy', e.target.value)}
                                    >
                                        <option value="">Select User</option>
                                        <option value="Jordan Ray">Jordan Ray</option>
                                        <option value="Alex Smith">Alex Smith</option>
                                        <option value="Sam Wilson">Sam Wilson</option>
                                    </select>
                                    {errors.createdBy && <span className="error-text">Please fill this field</span>}
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={closeModal}>Cancel</button>
                            <button className="btn-submit" onClick={handleSubmit}>Submit</button>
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
        </div>
    )
}

export default CustomerOrders
