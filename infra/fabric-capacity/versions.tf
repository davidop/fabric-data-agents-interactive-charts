terraform {
  required_version = ">= 1.8, < 2.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
  }
}

# Credenciales y suscripción fuera del código: sesión de Azure CLI y, si tienes varias, ARM_SUBSCRIPTION_ID.
provider "azurerm" {
  features {}
  resource_providers_to_register = ["Microsoft.Fabric"]
}
