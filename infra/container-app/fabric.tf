# Solo con `var.fabric`: la aplicación de Entra con la que el servidor pregunta al Data Agent en nombre de cada
# persona (RNF-05, RNF-12). Copilot inicia sesión con ella y pide `mcp.access`; el servidor canjea ese token por uno
# de Fabric. La configuración OAuth de Copilot la crea Agents Toolkit (src/m365-agent/m365agents.yml).
locals {
  fabric = var.fabric == null ? {} : { this = var.fabric }

  # Aplicaciones de Microsoft: Microsoft Graph y Power BI Service, que es la API de Fabric.
  microsoft_apis = var.fabric == null ? {} : {
    graph   = "00000003-0000-0000-c000-000000000000"
    powerbi = "00000009-0000-0000-c000-000000000000"
  }

  # Donde Teams recibe la respuesta del inicio de sesión. Es la misma para cualquier agente.
  copilot_redirect_uri = "https://teams.microsoft.com/api/platform/v1.0/oAuthRedirect"
}

data "azuread_client_config" "current" {
  for_each = local.fabric
}

data "azuread_service_principal" "api" {
  for_each  = local.microsoft_apis
  client_id = each.value
}

resource "random_uuid" "mcp_access" {
  for_each = local.fabric
}

resource "azuread_application" "mcp" {
  for_each         = local.fabric
  display_name     = var.name
  sign_in_audience = "AzureADMyOrg"
  owners           = [data.azuread_client_config.current[each.key].object_id]

  api {
    # El servidor solo acepta tokens v2: comprueba el emisor .../v2.0.
    requested_access_token_version = 2

    oauth2_permission_scope {
      id                         = random_uuid.mcp_access[each.key].result
      value                      = "mcp.access"
      type                       = "User"
      enabled                    = true
      admin_consent_display_name = "Preguntar por las ventas"
      admin_consent_description  = "Permite que Copilot pregunte al Data Agent de ventas en nombre de la persona."
      user_consent_display_name  = "Preguntar por las ventas"
      user_consent_description   = "Permite que Copilot pregunte al Data Agent de ventas en tu nombre."
    }
  }

  web {
    redirect_uris = [local.copilot_redirect_uri]
  }

  required_resource_access {
    resource_app_id = local.microsoft_apis.powerbi
    resource_access {
      id   = data.azuread_service_principal.api["powerbi"].oauth2_permission_scope_ids["DataAgent.Execute.All"]
      type = "Scope"
    }
  }

  required_resource_access {
    resource_app_id = local.microsoft_apis.graph
    dynamic "resource_access" {
      for_each = toset(["openid", "offline_access"])
      content {
        id   = data.azuread_service_principal.api["graph"].oauth2_permission_scope_ids[resource_access.value]
        type = "Scope"
      }
    }
  }

  # La dirección api://<client-id> la gestiona azuread_application_identifier_uri.
  lifecycle {
    ignore_changes = [identifier_uris]
  }
}

resource "azuread_application_identifier_uri" "mcp" {
  for_each       = local.fabric
  application_id = azuread_application.mcp[each.key].id
  identifier_uri = "api://${azuread_application.mcp[each.key].client_id}"
}

resource "azuread_service_principal" "mcp" {
  for_each  = local.fabric
  client_id = azuread_application.mcp[each.key].client_id
  owners    = [data.azuread_client_config.current[each.key].object_id]
}

# Queda en el estado local de Terraform, que Git ignora. Se borra con la aplicación.
resource "azuread_application_password" "mcp" {
  for_each       = local.fabric
  application_id = azuread_application.mcp[each.key].id
  display_name   = "servidor-mcp"
}

# Consentimiento de administrador para todo el tenant: así nadie ve una petición de permisos al iniciar sesión.
resource "azuread_service_principal_delegated_permission_grant" "apis" {
  for_each = var.fabric == null ? {} : {
    self    = { resource = azuread_service_principal.mcp["this"].object_id, scopes = ["mcp.access"] }
    powerbi = { resource = data.azuread_service_principal.api["powerbi"].object_id, scopes = ["DataAgent.Execute.All"] }
    graph   = { resource = data.azuread_service_principal.api["graph"].object_id, scopes = ["openid", "offline_access"] }
  }
  service_principal_object_id          = azuread_service_principal.mcp["this"].object_id
  resource_service_principal_object_id = each.value.resource
  claim_values                         = each.value.scopes
}
