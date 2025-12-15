function KPIWidget({ title = 'Total Orders', value = '0' }) {
    return (
        <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: '16px',
            justifyContent: 'center'
        }}>
            <div style={{
                fontSize: '13px',
                color: '#666',
                marginBottom: '8px',
                fontWeight: '400'
            }}>
                {title}
            </div>
            <div style={{
                fontSize: '32px',
                fontWeight: '600',
                color: '#1a1a1a'
            }}>
                {value}
            </div>
        </div>
    )
}

export default KPIWidget
