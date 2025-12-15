const ordersData = [
    {
        orderId: 'ORD-0001',
        quantity: 1,
        product: 'Fiber internet 300 Mbps',
        totalAmount: '$ 100.00'
    },
    {
        orderId: 'ORD-0002',
        quantity: 2,
        product: '5G Unlimited Mobile Plan',
        totalAmount: '$ 240.00'
    },
    {
        orderId: 'ORD-0002',
        quantity: 1,
        product: '5G Unlimited Mobile Plan',
        totalAmount: '$ 120.00'
    },
]

function DataTableWidget({ title = 'Pending orders', fontSize = 13, headerBgColor = '#fafafa' }) {
    return (
        <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
        }}>
            <div style={{
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#1a1a1a',
                borderBottom: '1px solid #f0f0f0'
            }}>
                {title}
            </div>
            <div style={{
                flex: 1,
                overflow: 'auto',
                padding: '0'
            }}>
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: `${fontSize}px`
                }}>
                    <thead>
                        <tr style={{
                            backgroundColor: headerBgColor,
                            borderBottom: '1px solid #f0f0f0'
                        }}>
                            <th style={{
                                padding: '12px 16px',
                                textAlign: 'left',
                                fontWeight: '500',
                                color: '#666',
                                fontSize: '12px'
                            }}>Order ID</th>
                            <th style={{
                                padding: '12px 16px',
                                textAlign: 'left',
                                fontWeight: '500',
                                color: '#666',
                                fontSize: '12px'
                            }}>Quantity</th>
                            <th style={{
                                padding: '12px 16px',
                                textAlign: 'left',
                                fontWeight: '500',
                                color: '#666',
                                fontSize: '12px'
                            }}>Product</th>
                            <th style={{
                                padding: '12px 16px',
                                textAlign: 'left',
                                fontWeight: '500',
                                color: '#666',
                                fontSize: '12px'
                            }}>Total amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ordersData.map((order, index) => (
                            <tr key={index} style={{
                                borderBottom: index !== ordersData.length - 1 ? '1px solid #f0f0f0' : 'none'
                            }}>
                                <td style={{
                                    padding: '12px 16px',
                                    color: '#1a1a1a'
                                }}>{order.orderId}</td>
                                <td style={{
                                    padding: '12px 16px',
                                    color: '#1a1a1a'
                                }}>{order.quantity}</td>
                                <td style={{
                                    padding: '12px 16px',
                                    color: '#1a1a1a'
                                }}>{order.product}</td>
                                <td style={{
                                    padding: '12px 16px',
                                    color: '#1a1a1a',
                                    fontWeight: '500'
                                }}>{order.totalAmount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default DataTableWidget

