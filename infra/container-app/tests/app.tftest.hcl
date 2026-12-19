# Comprueba RNF-10 sin suscripción ni credenciales: el proveedor es simulado.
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

# Sin la variable `fabric`, la aplicación de Entra no se crea; su proveedor no se llega a usar.
mock_provider "azuread" {}
mock_provider "random" {}

variables {
  image = "ghcr.io/ejemplo/servidor@sha256:0000000000000000000000000000000000000000000000000000000000000000"
}

run "una_copia_siempre_encendida_y_ninguna_mas" {
  assert {
    condition     = azurerm_container_app.mcp.template[0].min_replicas == 1 && azurerm_container_app.mcp.template[0].max_replicas == 1
    error_message = "Debe haber exactamente una copia: sin arranques en frío y con el gasto de cómputo acotado."
  }
}

run "solo_datos_simulados_y_sin_secretos" {
  assert {
    condition     = local.settings.DATA_AGENT_ADAPTER == "fixture"
    error_message = "Este despliegue no tiene autenticación: solo puede servir datos simulados."
  }

  assert {
    condition     = length(azurerm_container_app.mcp.secret) == 0
    error_message = "El servidor simulado no necesita ningún secreto."
  }

  assert {
    condition     = { for setting in azurerm_container_app.mcp.template[0].container[0].env : setting.name => setting.value } == local.settings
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

run "sin_fabric_no_hay_aplicacion_de_entra" {
  assert {
    condition     = length(azuread_application.mcp) == 0 && length(azuread_application_password.mcp) == 0
    error_message = "El servidor simulado no necesita aplicación de Entra ni secreto."
  }
}
