# La especificación decide qué entornos existen. Terraform solo los materializa.
locals {
  spec         = yamldecode(file("${path.module}/../../specs/001-graficos-conversacionales/solution.yml"))
  environments = local.spec.environments
}

data "fabric_capacity" "this" {
  display_name = var.capacity_name

  lifecycle {
    postcondition {
      condition     = self.state == "Active"
      error_message = "La capacidad '${var.capacity_name}' no está activa. Reanúdala antes de aplicar."
    }
  }
}

resource "fabric_workspace" "env" {
  for_each = local.environments

  display_name = each.value.workspace
  description  = "${local.spec.solution} (${each.key}). Gestionado con Terraform: no editar en el portal."
  capacity_id  = data.fabric_capacity.this.id
}

resource "fabric_workspace_role_assignment" "admins" {
  for_each = var.admin_group_id == null ? {} : local.environments

  workspace_id = fabric_workspace.env[each.key].id
  role         = "Admin"
  principal = {
    id   = var.admin_group_id
    type = "Group"
  }
}

resource "fabric_workspace_role_assignment" "deployer" {
  for_each = var.deployer_object_id == null ? {} : local.environments

  workspace_id = fabric_workspace.env[each.key].id
  role         = "Contributor"
  principal = {
    id   = var.deployer_object_id
    type = "ServicePrincipal"
  }
}

resource "fabric_workspace_role_assignment" "contributors" {
  for_each = merge([
    for env, ids in var.contributors : { for id in ids : "${env}/${id}" => { env = env, id = id } }
  ]...)

  workspace_id = fabric_workspace.env[each.value.env].id
  role         = "Contributor"
  principal = {
    id   = each.value.id
    type = "User"
  }
}
