# El servidor MCP para que Copilot llegue a él durante la sesión. Bórralo con `terraform destroy` al terminar.
# Sin `var.fabric` sirve datos simulados y no tiene autenticación: quien conozca la dirección puede usarlo.
# Con `var.fabric` pregunta al Data Agent con la identidad de cada persona (fabric.tf).
locals {
  port = 3000

  settings = merge({
    DATA_AGENT_ADAPTER = var.fabric == null ? "fixture" : "fabric"
    HOST               = "0.0.0.0"
    PORT               = tostring(local.port)
    # El servidor rechaza cualquier otra dirección. Azure la forma con el nombre y el dominio del entorno.
    PUBLIC_URL = "https://${var.name}.${azurerm_container_app_environment.mcp.default_domain}"
    }, var.fabric == null ? {} : {
    ENTRA_TENANT_ID    = data.azuread_client_config.current["this"].tenant_id
    ENTRA_CLIENT_ID    = azuread_application.mcp["this"].client_id
    DATA_AGENT_MCP_URL = var.fabric.data_agent_mcp_url
  })
}

resource "azurerm_resource_group" "mcp" {
  name     = "rg-${var.name}"
  location = var.location
}

# Sin `logs_destination`, los registros solo se ven en directo y no generan coste.
resource "azurerm_container_app_environment" "mcp" {
  name                = "cae-${var.name}"
  resource_group_name = azurerm_resource_group.mcp.name
  location            = azurerm_resource_group.mcp.location

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

resource "azurerm_container_app" "mcp" {
  name                         = var.name
  resource_group_name          = azurerm_resource_group.mcp.name
  container_app_environment_id = azurerm_container_app_environment.mcp.id
  workload_profile_name        = "Consumption"
  revision_mode                = "Single"

  ingress {
    external_enabled           = true
    allow_insecure_connections = false
    target_port                = local.port
    transport                  = "http"

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  # El secreto de la aplicación de Entra, solo con datos reales. Nunca va como variable en claro.
  dynamic "secret" {
    for_each = azuread_application_password.mcp
    content {
      name  = "entra-client-secret"
      value = secret.value.value
    }
  }

  template {
    min_replicas = 1
    max_replicas = 1

    container {
      name   = "servidor-mcp"
      image  = var.image
      cpu    = 0.5
      memory = "1Gi"

      dynamic "env" {
        for_each = local.settings
        content {
          name  = env.key
          value = env.value
        }
      }

      dynamic "env" {
        for_each = azuread_application_password.mcp
        content {
          name        = "ENTRA_CLIENT_SECRET"
          secret_name = "entra-client-secret"
        }
      }

      # Por TCP: con HTTP, la dirección sería la IP del contenedor y el servidor la rechazaría.
      startup_probe {
        transport = "TCP"
        port      = local.port
      }

      readiness_probe {
        transport = "TCP"
        port      = local.port
      }

      liveness_probe {
        transport = "TCP"
        port      = local.port
      }
    }
  }
}
