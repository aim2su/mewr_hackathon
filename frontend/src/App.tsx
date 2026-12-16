import { useEffect } from "react"
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom"
import { Layout } from "./components/Layout"
import { ResidentLayout } from "./components/ResidentLayout"
import { RequireResident, RequireStaff } from "./components/Guards"
import { Empty } from "./components/ui"
import { usePageTitle } from "./lib/hooks"
import { useI18n } from "./i18n"
import { Login } from "./pages/Login"
import { Dashboard } from "./pages/Dashboard"
import { Accounts } from "./pages/Accounts"
import { AccountDetail } from "./pages/AccountDetail"
import { Appeals } from "./pages/Appeals"
import { AppealDetail } from "./pages/AppealDetail"
import { NewAppeal } from "./pages/NewAppeal"
import { Reference } from "./pages/Reference"
import { MapPage } from "./pages/MapPage"
import { AccountsNew } from "./pages/AccountsNew"
import { PrintAppeal } from "./pages/PrintAppeal"
import { PrintAccount } from "./pages/PrintAccount"
import { MyHome } from "./pages/MyHome"
import { MyAppeals } from "./pages/MyAppeals"
import { MyAppealDetail } from "./pages/MyAppealDetail"
import { MyNew } from "./pages/MyNew"

const ScrollTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const NotFound = () => {
  const { t } = useI18n()
  usePageTitle(t("common.notFoundPage"))
  return <Empty title={t("common.notFoundPage")} text={t("common.notFoundPageText")} />
}

export const App = () => (
  <BrowserRouter>
    <ScrollTop />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/print/appeal/:number" element={<PrintAppeal />} />
      <Route path="/print/account/:id" element={<PrintAccount />} />
      <Route element={<RequireStaff><Layout /></RequireStaff>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/accounts/new" element={<AccountsNew />} />
        <Route path="/accounts/:id" element={<AccountDetail />} />
        <Route path="/appeals" element={<Appeals />} />
        <Route path="/appeals/new" element={<NewAppeal />} />
        <Route path="/appeals/:number" element={<AppealDetail />} />
        <Route path="/reference" element={<Reference />} />
        <Route path="/map" element={<MapPage />} />
      </Route>
      <Route element={<RequireResident><ResidentLayout /></RequireResident>}>
        <Route path="/my" element={<MyHome />} />
        <Route path="/my/appeals" element={<MyAppeals />} />
        <Route path="/my/new" element={<MyNew />} />
        <Route path="/my/appeals/:number" element={<MyAppealDetail />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
)