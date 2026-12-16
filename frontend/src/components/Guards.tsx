import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { api } from "../services/api"

export const RequireStaff = ({ children }: { children: ReactNode }) => {
  const session = api.auth.session()
  if (!session || session.role !== "staff") return <Navigate to="/login" replace />
  return <>{children}</>
}

export const RequireResident = ({ children }: { children: ReactNode }) => {
  const session = api.auth.session()
  if (!session || session.role !== "resident") return <Navigate to="/login" replace />
  return <>{children}</>
}