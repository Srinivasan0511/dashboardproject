import { Routes, Route } from 'react-router-dom'
import CustomerOrders from './pages/CustomerOrders'
import ConfigureDashboard from './pages/ConfigureDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<CustomerOrders />} />
      <Route path="/configure" element={<ConfigureDashboard />} />
    </Routes>
  )
}

export default App
