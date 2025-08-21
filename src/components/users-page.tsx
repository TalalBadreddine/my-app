import { useState, useEffect } from "react"
import { UsersTable } from "./users-table"
import { Pagination } from "./pagination"
import { PageSizeSelector } from "./page-size-selector"
import { usersService, type User } from "../repository/usersService"
import { Loader2 } from "lucide-react"

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [totalUsers, setTotalUsers] = useState(0)

  const fetchUsers = async (page: number, limit: number) => {
    try {
      setLoading(true)
      setError(null)

      const response = await usersService.fetchAll({
        page,
        limit
      })
      
      setUsers(response.data)
      setTotalUsers(response.total ?? 0)
      
      // If we got fewer users than requested, there's no next page
      setHasNextPage(response.data.length === limit)
    } catch (err) {
      setError('Failed to fetch users. Please try again later.')
      console.error('Error fetching users:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers(currentPage, pageSize)
  }, [currentPage, pageSize])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }


  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => fetchUsers(currentPage, pageSize)}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
        <p className="text-gray-600 mt-2">Manage and view all users in the system</p>
      </div>

      <div className="space-y-4">
        {loading ? <Loader2 className="animate-spin h-10 w-10 flex  mt-20  mx-auto justify-center items-center" /> :
          <>
            <div className="flex items-center justify-between mb-4">
              <PageSizeSelector
                pageSize={pageSize}
                onPageSizeChange={handlePageSizeChange}
              />
              <div className="text-sm text-gray-700">
                Total: {totalUsers} users
              </div>
            </div>

            <UsersTable users={users} />

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, (currentPage - 1) * pageSize + users.length)} of {totalUsers} users
              </p>

              <Pagination
                currentPage={currentPage}
                hasNextPage={hasNextPage}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        }
      </div>
    </div>
  )
}