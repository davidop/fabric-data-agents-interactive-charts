# Comprueba RNF-11 sin suscripción ni credenciales: el proveedor es simulado.
mock_provider "azurerm" {
  mock_resource "azurerm_resource_group" {
    defaults = {
      id = "/subscriptions/11111111-1111-1111-1111-111111111111/resourceGroups/rg-simulado"
    }
  }
}

variables {
  administrators = ["persona@ejemplo.onmicrosoft.com"]
}

run "f2_de_pago_por_defecto" {
  assert {
    condition     = azurerm_fabric_capacity.this.sku[0].name == "F2" && azurerm_fabric_capacity.this.sku[0].tier == "Fabric"
    error_message = "Por defecto debe ser una F2, la más pequeña que admite Data Agents."
  }
}

run "grupo_de_recursos_propio" {
  assert {
    condition     = azurerm_fabric_capacity.this.resource_group_name == azurerm_resource_group.fabric.name && azurerm_resource_group.fabric.name != "rg-graficos-ventas"
    error_message = "La capacidad va en su propio grupo, para borrarla sin tocar el servidor simulado (D-25)."
  }
}

run "administradores_de_la_variable" {
  assert {
    condition     = azurerm_fabric_capacity.this.administration_members == toset(["persona@ejemplo.onmicrosoft.com"])
    error_message = "Los administradores deben salir de la variable, no del código."
  }
}

run "sin_administradores_falla" {
  command = plan

  variables {
    administrators = []
  }

  expect_failures = [var.administrators]
}

run "la_capacidad_de_prueba_no_vale" {
  command = plan

  variables {
    sku = "FT1"
  }

  expect_failures = [var.sku]
}
