terraform {
  required_version = ">= 1.8, < 2.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 5.16"
    }
    azuread = {
      source  = "hashicorp/azuread"
      version = "~> 3.4"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.7"
    }
  }
}

# Credenciales y suscripción fuera del código: sesión de Azure CLI y, si tienes varias, ARM_SUBSCRIPTION_ID.
provider "azurerm" {
  features {}
  resource_providers_to_register = ["Microsoft.App"]
}

# El tenant es el de la sesión de Azure CLI.
provider "azuread" {}
