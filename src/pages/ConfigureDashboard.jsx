import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import GridCanvas from '../components/GridCanvas'

function ConfigureDashboard() {
    const navigate = useNavigate()
    const [widgets, setWidgets] = useState([])
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

    const handleCancel = () => {
        navigate('/')
    }

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type })
        setTimeout(() => {
            setToast({ show: false, message: '', type: 'success' })
        }, 3000)
    }

    const hideToast = () => {
        setToast({ show: false, message: '', type: 'success' })
    }

    const handleSave = () => {
        // Save widgets to localStorage
        localStorage.setItem('dashboardWidgets', JSON.stringify(widgets))
        showToast('Saved changes successfully')

        // Navigate after showing toast
        setTimeout(() => {
            navigate('/')
        }, 1500)
    }

    return (
        <div className="card">
            <div className="configure-page">
                {/* Header */}
                <div className="configure-header">
                    <button className="back-button" onClick={() => navigate('/')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div>
                        <h1 className="page-title">Configure dashboard</h1>
                        <p className="page-subtitle">Configure your dashboard to start viewing analytics</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="configure-content">
                    <Sidebar />
                    <GridCanvas onWidgetsChange={setWidgets} />
                </div>

                {/* Footer */}
                <div className="configure-footer">
                    <button className="btn-cancel" onClick={handleCancel}>
                        Cancel
                    </button>
                    <button className="btn-save" onClick={handleSave}>
                        Save
                    </button>
                </div>
            </div>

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

export default ConfigureDashboard
