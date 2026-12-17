variable "image" {
  description = "Imagen pública del servidor, con su resumen: registro/nombre@sha256:... Lo muestra el workflow `image` al terminar."
  type        = string

  validation {
    condition     = can(regex("^[^@\\s]+@sha256:[0-9a-f]{64}$", var.image))
    error_message = "Indica la imagen con su resumen (@sha256:...), no con una etiqueta: una etiqueta puede cambiar después del ensayo."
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
