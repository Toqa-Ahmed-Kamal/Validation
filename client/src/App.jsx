import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5006'
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProfile = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/me`, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        const responseText = await response.text()
        throw new Error(`Request failed with status ${response.status}${responseText ? `: ${responseText}` : ''}`)
      }

      const payload = await response.json()
      setData(payload)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  return (
    <main className="container">
      <h1>Windows Authentication + Active Directory</h1>
      <p className="subtitle">React client with ASP.NET Core Negotiate authentication</p>

      <div className="card">
        <button onClick={loadProfile} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh Profile'}
        </button>

        {error && <p className="error">{error}</p>}

        {data && (
          <>
            <p>
              <strong>Authenticated:</strong> {String(data.isAuthenticated)}
            </p>
            <p>
              <strong>User:</strong> {data.name || '-'}
            </p>
            <p>
              <strong>Domain:</strong> {data.domain || '-'}
            </p>
            <p>
              <strong>SAM Account:</strong> {data.samAccountName || '-'}
            </p>
            <p>
              <strong>Auth Type:</strong> {data.authenticationType || '-'}
            </p>

            <h2>Role Claims</h2>
            <ul>
              {data.roleClaims?.length
                ? data.roleClaims.map((item) => <li key={item}>{item}</li>)
                : <li>No role claims found</li>}
            </ul>

            <h2>Group SID Claims</h2>
            <ul>
              {data.groupSidClaims?.length
                ? data.groupSidClaims.map((item) => <li key={item}>{item}</li>)
                : <li>No group SID claims found</li>}
            </ul>
          </>
        )}
      </div>
    </main>
  )
}

export default App
