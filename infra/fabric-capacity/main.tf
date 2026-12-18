# La capacidad de Fabric de pago que necesitan los Data Agents (RNF-11, D-25).
# Cobra cada hora que está encendida: páusala entre usos y bórrala con `terraform destroy` al terminar.
resource "azurerm_resource_group" "fabric" {
  name     = "rg-${var.name}"
  location = var.location
}

resource "azurerm_fabric_capacity" "this" {
  name                   = var.name
  resource_group_name    = azurerm_resource_group.fabric.name
  location               = azurerm_resource_group.fabric.location
  administration_members = var.administrators

  sku {
    name = var.sku
    tier = "Fabric"
  }
}
