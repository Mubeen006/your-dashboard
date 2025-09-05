import { Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuthContext } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import Header from './components/Header'
import Sidebar from './components/Sidebar/Sidebar'
import Overview from './components/Overview'
import TasksPage from './pages/TasksPage'
import CalendarPage from './pages/CalendarPage'
import RemindersPage from './pages/RemindersPage'
import LoginPage from './pages/LoginPage'

const AppContent = () => {
  const { isAuthenticated, loading } = useAuthContext()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 theme-transition">
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 theme-transition p-6">
            <div className="max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/reminder" element={<RemindersPage />} />
                <Route path="/progress" element={
                  <div>
                    <h1 className="text-2xl font-semibold text-primary theme-transition mb-6">Progress Project</h1>
                    <div className="card-bg theme-transition rounded-lg p-6 shadow-sm">
                      <p className="text-secondary theme-transition">Progress project content will be implemented.</p>
                    </div>
                  </div>
                } />
                <Route path="/messages" element={
                  <div>
                    <h1 className="text-2xl font-semibold text-primary theme-transition mb-6">Messages</h1>
                    <div className="card-bg theme-transition rounded-lg p-6 shadow-sm">
                      <p className="text-secondary theme-transition">Messages content will be implemented.</p>
                    </div>
                  </div>
                } />
                <Route path="/settings" element={
                  <div>
                    <h1 className="text-2xl font-semibold text-primary theme-transition mb-6">Settings</h1>
                    <div className="card-bg theme-transition rounded-lg p-6 shadow-sm">
                      <p className="text-secondary theme-transition">Settings content will be implemented.</p>
                    </div>
                  </div>
                } />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App