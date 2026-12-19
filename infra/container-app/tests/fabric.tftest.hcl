# Comprueba RNF-12 sin suscripción ni credenciales: los proveedores son simulados.
mock_provider "azurerm" {
  mock_resource "azurerm_resource_group" {
    defaults = {
      id = "/subscriptions/11111111-1111-1111-1111-111111111111/resourceGroups/rg-simulado"
    }
  }

  mock_resource "azurerm_container_app_environment" {
    defaults = {
      id             = "/subscriptions/11111111-1111-1111-1111-111111111111/resourceGroups/rg-simulado/providers/Microsoft.App/managedEnvironments/cae-simulado"
      default_domain = "simulado.spaincentral.azurecontainerapps.io"
    }
  }
}

mock_provider "azuread" {
  mock_data "azuread_client_config" {
    defaults = {
      tenant_id = "33333333-3333-3333-3333-333333333333"
      object_id = "44444444-4444-4444-4444-444444444444"
    }
  }

  mock_data "azuread_service_principal" {
    defaults = {
      object_id = "55555555-5555-5555-5555-555555555555"
      oauth2_permission_scope_ids = {
        "DataAgent.Execute.All" = "66666666-6666-6666-6666-666666666666"
        openid                  = "77777777-7777-7777-7777-777777777777"
        offline_access          = "88888888-8888-8888-8888-888888888888"
      }
    }
  }

  mock_resource "azuread_application" {
    defaults = {
      id        = "/applications/99999999-9999-9999-9999-999999999999"
      client_id = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
    }
  }

  mock_resource "azuread_service_principal" {
    defaults = {
      object_id = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"
    }
  }

  mock_resource "azuread_application_password" {
    defaults = {
      value = "secreto-simulado"
    }
  }
}

mock_provider "random" {
  mock_resource "random_uuid" {
    defaults = {
      result = "cccccccc-cccc-cccc-cccc-cccccccccccc"
    }
  }
}

variables {
  image = "ghcr.io/ejemplo/servidor@sha256:0000000000000000000000000000000000000000000000000000000000000000"
  name  = "graficos-ventas-fabric"
  fabric = {
    data_agent_mcp_url = "https://api.fabric.microsoft.com/v1/mcp/workspaces/11111111-1111-1111-1111-111111111111/dataagents/22222222-2222-2222-2222-222222222222/agent"
  }
}

run "con_fabric_el_servidor_pregunta_con_la_identidad_de_cada_persona" {
  assert {
    condition     = local.settings.DATA_AGENT_ADAPTER == "fabric"
    error_message = "Con la variable fabric, el servidor debe usar el Data Agent real."
  }

  assert {
    condition = (
      local.settings.ENTRA_CLIENT_ID == "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" &&
      local.settings.ENTRA_TENANT_ID == "33333333-3333-3333-3333-333333333333" &&
      local.settings.DATA_AGENT_MCP_URL == var.fabric.data_agent_mcp_url
    )
    error_message = "El servidor no recibe la aplicación de Entra o el endpoint del Data Agent."
  }
}

run "el_secreto_va_como_secreto_del_contenedor" {
  assert {
    condition     = length(azurerm_container_app.mcp.secret) == 1
    error_message = "El secreto de la aplicación debe ir como secreto del contenedor."
  }

  assert {
    condition = anytrue([
      for setting in azurerm_container_app.mcp.template[0].container[0].env :
      setting.name == "ENTRA_CLIENT_SECRET" && setting.secret_name != null && setting.value == null
    ])
    error_message = "ENTRA_CLIENT_SECRET debe leerse del secreto, no ir como variable en claro."
  }

  assert {
    condition     = !contains(values(local.settings), "secreto-simulado")
    error_message = "El secreto no puede aparecer en la configuración en claro."
  }
}

run "la_aplicacion_expone_mcp_access_y_acepta_a_copilot" {
  assert {
    condition = (
      azuread_application.mcp["this"].api[0].requested_access_token_version == 2 &&
      one(azuread_application.mcp["this"].api[0].oauth2_permission_scope).value == "mcp.access"
    )
    error_message = "El servidor valida tokens v2 con el permiso mcp.access."
  }

  assert {
    condition     = azuread_application_identifier_uri.mcp["this"].identifier_uri == "api://aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
    error_message = "El permiso se pide como api://<client-id>/mcp.access."
  }

  assert {
    condition     = contains(azuread_application.mcp["this"].web[0].redirect_uris, "https://teams.microsoft.com/api/platform/v1.0/oAuthRedirect")
    error_message = "Copilot recibe el inicio de sesión en la dirección de Teams."
  }
}

run "el_consentimiento_cubre_solo_lo_necesario" {
  assert {
    condition = (
      toset(azuread_service_principal_delegated_permission_grant.apis["powerbi"].claim_values) == toset(["DataAgent.Execute.All"]) &&
      toset(azuread_service_principal_delegated_permission_grant.apis["self"].claim_values) == toset(["mcp.access"]) &&
      toset(azuread_service_principal_delegated_permission_grant.apis["graph"].claim_values) == toset(["openid", "offline_access"])
    )
    error_message = "El consentimiento de administrador solo debe cubrir mcp.access, DataAgent.Execute.All, openid y offline_access."
  }

  assert {
    condition = anytrue([
      for api in azuread_application.mcp["this"].required_resource_access :
      api.resource_app_id == "00000009-0000-0000-c000-000000000000" && one(api.resource_access).id == "66666666-6666-6666-6666-666666666666"
    ])
    error_message = "La aplicación debe pedir DataAgent.Execute.All a Power BI Service."
  }
}

run "el_endpoint_debe_ser_un_data_agent_de_fabric" {
  command = plan

  variables {
    fabric = {
      data_agent_mcp_url = "https://ejemplo.com/agent"
    }
  }

  expect_failures = [var.fabric]
}
