output "mcp_server_url" {
  description = "Dirección para MCP_SERVER_URL, en src/m365-agent/env/.env.dev."
  value       = "${local.settings.PUBLIC_URL}/mcp"
}

output "entra_client_id" {
  description = "Solo con datos reales: el client ID para la configuración OAuth del agente (MCP_CLIENT_ID)."
  value       = one([for app in azuread_application.mcp : app.client_id])
}

output "entra_client_secret" {
  description = "Solo con datos reales: el secreto para la configuración OAuth del agente (SECRET_MCP_CLIENT_SECRET)."
  value       = one([for password in azuread_application_password.mcp : password.value])
  sensitive   = true
}

output "entra_tenant_id" {
  description = "Solo con datos reales: el tenant de la aplicación de Entra."
  value       = one([for config in data.azuread_client_config.current : config.tenant_id])
}
