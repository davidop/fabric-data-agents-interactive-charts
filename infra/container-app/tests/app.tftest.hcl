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
  fabric = {
    data_agent_mcp_url = "https://api.fabric.microsoft.com/v1/mcp/workspaces/11111111-1111-1111-1111-111111111111/dataagents/22222222-2222-2222-2222-222222222222/agent"
  }
}

run "una_copia_siempre_encendida_y_ninguna_mas" {
  assert {
    condition     = azurerm_container_app.mcp.template[0].min_replicas == 1 && azurerm_container_app.mcp.template[0].max_replicas == 1
    error_message = "Debe haber exactamente una copia: sin arranques en frío y con el gasto de cómputo acotado."
  }
}

run "el_contenedor_recibe_la_configuracion" {
  assert {
    condition     = { for setting in azurerm_container_app.mcp.template[0].container[0].env : setting.name => setting.value if setting.name != "ENTRA_CLIENT_SECRET" } == local.settings
    error_message = "El contenedor no recibe la configuración esperada."
  }
}

run "la_direccion_publica_es_la_que_acepta_el_servidor" {
  assert {
    condition     = local.settings.PUBLIC_URL == "https://graficos-ventas.simulado.spaincentral.azurecontainerapps.io"
    error_message = "PUBLIC_URL no coincide con la dirección que Azure asigna a la aplicación."
  }

  assert {
    condition     = output.mcp_server_url == "${local.settings.PUBLIC_URL}/mcp"
    error_message = "La dirección para el agente debe ser la pública, con /mcp al final."
  }

  assert {
    condition     = azurerm_container_app.mcp.ingress[0].external_enabled && !azurerm_container_app.mcp.ingress[0].allow_insecure_connections
    error_message = "Copilot necesita una dirección pública, y solo por https."
  }
}

# Una comprobación HTTP llegaría con la IP del contenedor como dirección, y el servidor la rechaza.
run "la_salud_se_comprueba_por_tcp" {
  assert {
    condition = alltrue([
      for probe in concat(
        azurerm_container_app.mcp.template[0].container[0].startup_probe,
        azurerm_container_app.mcp.template[0].container[0].readiness_probe,
        azurerm_container_app.mcp.template[0].container[0].liveness_probe,
      ) : probe.transport == "TCP" && probe.port == azurerm_container_app.mcp.ingress[0].target_port
    ])
    error_message = "Las comprobaciones de salud deben ser TCP y apuntar al puerto del servidor."
  }
}

run "la_imagen_va_fijada_por_su_resumen" {
  command = plan

  variables {
    image = "ghcr.io/ejemplo/servidor:latest"
  }

  expect_failures = [var.image]
}

# Ya no hay servidor simulado: sin el Data Agent, no se despliega nada.
run "sin_fabric_no_se_despliega" {
  command = plan

  variables {
    fabric = null
  }

  expect_failures = [var.fabric]
}
