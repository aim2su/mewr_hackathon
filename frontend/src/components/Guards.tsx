import { Navigate, useLocation } from "react-router-dom"
import { api } from "../services/api"
import type { Role } from "../services/types"

export const STAFF_ROLES: Role[] = ["superadmin", "operator", "dept-abon", "dept-pay", "dept-tech", "dept-kipia", "dept-emg", "dept-legal"]

export const RequireRole = ({ roles, children }: { roles: Role[]; children: React.ReactNode }) => {
  const session = api.auth.session()
  const location = useLocation()

  if (!session || !roles.includes(session.role)) {
    if (location.pathname === "/login") return null
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export const RequireResident = ({ children }: { children: React.ReactNode }) => {
  const session = api.auth.session()
  const location = useLocation()

  if (!session || session.role !== "resident") {
    if (location.pathname === "/login") return null
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}