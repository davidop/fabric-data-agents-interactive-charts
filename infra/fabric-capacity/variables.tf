variable "administrators" {
  description = "Correos (UPN) de quienes administran la capacidad. Al menos uno."
  type        = set(string)

  validation {
    condition     = length(var.administrators) > 0
    error_message = "Indica al menos una persona que administre la capacidad."
  }
}

variable "location" {
  description = "Región de Azure. Debe ser la misma que la del tenant de Fabric para usar Copilot sin procesar datos fuera."
  type        = string
  default     = "spaincentral"
}

variable "name" {
  description = "Nombre de la capacidad: minúsculas y números, empezando por letra. Fabric la muestra con este nombre."
  type        = string
  default     = "fcgraficosventas"

  validation {
    condition     = can(regex("^[a-z][a-z0-9]{2,62}$", var.name))
    error_message = "El nombre solo admite minúsculas y números, empieza por letra y tiene entre 3 y 63 caracteres."
  }
}

variable "sku" {
  description = "Tamaño de la capacidad. F2 es el mínimo que admite Data Agents."
  type        = string
  default     = "F2"

  validation {
    condition     = can(regex("^F(2|4|8|16|32|64|128|256|512|1024|2048)$", var.sku))
    error_message = "Indica un tamaño F de pago: F2, F4, F8... La capacidad de prueba no admite Data Agents."
  }
}
