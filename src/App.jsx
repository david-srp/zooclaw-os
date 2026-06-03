import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/layout/AppShell.jsx'
import Landing from './pages/Landing.jsx'
import Checkout from './pages/Checkout.jsx'
import ChatPage from './pages/app/ChatPage.jsx'
import WorkbenchPage from './pages/app/WorkbenchPage.jsx'
import TaskCenterPage from './pages/app/TaskCenterPage.jsx'
import LibraryPage from './pages/app/LibraryPage.jsx'
import CustomizePage from './pages/app/CustomizePage.jsx'
import TalentMarketPage from './pages/app/TalentMarketPage.jsx'
import BillingPage from './pages/app/BillingPage.jsx'
import SettingsPage from './pages/app/SettingsPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Navigate to="/app/chat" replace />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="chat/:agentId" element={<ChatPage />} />
        <Route path="workbench" element={<WorkbenchPage />} />
        <Route path="tasks" element={<TaskCenterPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="customize" element={<CustomizePage />} />
        <Route path="market" element={<TalentMarketPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
