output "mcp_server_url" {
  description = "Dirección para MCP_SERVER_URL, en src/m365-agent/env/.env.dev."
  value       = "${local.settings.PUBLIC_URL}/mcp"
}
