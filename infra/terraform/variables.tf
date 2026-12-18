variable "capacity_name" {
  description = "Nombre de la capacidad de Fabric existente que alojará los workspaces."
  type        = string
}

variable "admin_group_id" {
  description = "Object ID del grupo de Entra ID que administra los workspaces. Opcional."
  type        = string
  default     = null
}

variable "deployer_object_id" {
  description = "Object ID de la service principal que despliega de forma desatendida. Omítelo si es la misma identidad que ejecuta Terraform, porque ya es administradora."
  type        = string
  default     = null
}

variable "contributors" {
  description = "Object ID de las personas con rol Contributor, por entorno. Ven todos los datos: los roles por región no se aplican a quien puede editar (D-11)."
  type        = map(set(string))
  default     = {}

  validation {
    condition = alltrue([
      for env in keys(var.contributors) :
      contains(keys(yamldecode(file("${path.module}/../../specs/001-graficos-conversacionales/solution.yml")).environments), env)
    ])
    error_message = "Cada clave debe ser un entorno de solution.yml."
  }
}
