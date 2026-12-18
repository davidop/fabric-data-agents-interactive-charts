output "capacity_name" {
  description = "Nombre de la capacidad. Es el valor de `capacity_name` en infra/terraform."
  value       = azurerm_fabric_capacity.this.name
}

output "capacity_id" {
  description = "ID de Azure de la capacidad, para pausarla y reanudarla."
  value       = azurerm_fabric_capacity.this.id
}
