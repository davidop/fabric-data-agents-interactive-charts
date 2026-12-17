# El servidor MCP con datos simulados, para que Copilot llegue a él durante la sesión.
# No tiene autenticación: quien conozca la dirección puede usarlo. Bórralo con `terraform destroy` al terminar.
locals {
  port = 3000

  settings = {
    DATA_AGENT_ADAPTER = "fixture"
    HOST               = "0.0.0.0"
    PORT               = tostring(local.port)
    # El servidor rechaza cualquier otra dirección. Azure la forma con el nombre y el dominio del entorno.
    PUBLIC_URL = "https://${var.name}.${azurerm_container_app_environment.mcp.default_domain}"
  }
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
