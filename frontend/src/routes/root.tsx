import { Outlet } from '@tanstack/react-router'
import { useSelector } from 'react-redux'
import type { RootState } from '../app/store'
import RequireAuth from '../components/RequireAuth'
import AppShell from '../components/AppShell'

export default function RootLayout() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)

  return (
    <RequireAuth isAuthenticated={isAuthenticated}>
      <AppShell>
        <Outlet />
      </AppShell>
    </RequireAuth>
  )
}
