import { defineWidgetConfig } from "@medusajs/admin-sdk"
import logo from "../assets/saf-logo-light.svg"

/** SAF logo above the dashboard login form. */
const LoginLogo = () => (
  <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
    <img src={logo} alt="SAF — Everyday just got elevated" style={{ height: 96, width: "auto" }} />
  </div>
)

export const config = defineWidgetConfig({ zone: "login.before" })

export default LoginLogo
