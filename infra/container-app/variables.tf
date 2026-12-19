variable "image" {
  description = "Imagen pública del servidor, con su resumen: registro/nombre@sha256:... Lo muestra el workflow `image` al terminar."
  type        = string

  validation {
    condition     = can(regex("^[^@\\s]+@sha256:[0-9a-f]{64}$", var.image))
    error_message = "Indica la imagen con su resumen (@sha256:...), no con una etiqueta: una etiqueta puede cambiar después del ensayo."
  }
}

variable "fabric" {
  description = "Para el servidor con datos reales: el endpoint MCP del Data Agent publicado. Sin esto, solo sirve datos simulados. No lo subas al repositorio: lleva IDs del entorno."
  type = object({
    data_agent_mcp_url = string
  })
  default = null

  validation {
    condition     = var.fabric == null ? true : can(regex("^https://api\\.fabric\\.microsoft\\.com/v1/mcp/workspaces/[0-9a-f-]{36}/dataagents/[0-9a-f-]{36}/agent$", var.fabric.data_agent_mcp_url))
    error_message = "data_agent_mcp_url debe ser el endpoint MCP de un Data Agent: https://api.fabric.microsoft.com/v1/mcp/workspaces/<id>/dataagents/<id>/agent."
  }
}

variable "location" {
  description = "Región de Azure."
  type        = string
  default     = "spaincentral"
}

variable "name" {
  description = "Nombre del servidor. El grupo de recursos y el entorno lo usan con un prefijo."
  type        = string
  default     = "graficos-ventas"
}
