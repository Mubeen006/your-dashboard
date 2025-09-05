import Header from '../components/Header'
import Sidebar from '../components/Sidebar/Sidebar'

const DashboardPage = () => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
            {/* Dashboard content will be implemented in Task-1 */}
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardPage