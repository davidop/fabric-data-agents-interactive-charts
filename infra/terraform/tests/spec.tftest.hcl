# Comprueba RNF-01 sin tenant ni credenciales: el proveedor es simulado.
mock_provider "fabric" {
  mock_data "fabric_capacity" {
    defaults = {
      id    = "11111111-1111-1111-1111-111111111111"
      state = "Active"
    }
  }
}

variables {
  capacity_name = "capacidad-simulada"
}

run "un_workspace_por_entorno_de_la_spec" {
  command = plan

  assert {
    condition     = toset(keys(fabric_workspace.env)) == toset(keys(local.environments))
    error_message = "Los workspaces no coinciden con los entornos de solution.yml."
  }

  assert {
    condition     = alltrue([for env, ws in fabric_workspace.env : ws.display_name == local.environments[env].workspace])
    error_message = "Algún workspace no usa el nombre definido en la especificación."
  }
}

run "los_permisos_son_opcionales" {
  command = plan

  assert {
    condition     = length(fabric_workspace_role_assignment.admins) == 0 && length(fabric_workspace_role_assignment.deployer) == 0
    error_message = "Sin IDs de identidad no se debe crear ninguna asignación de rol."
  }
}

run "colaboradores_solo_en_su_entorno" {
  command = plan

  variables {
    contributors = { test = ["22222222-2222-2222-2222-222222222222"] }
  }

  assert {
    condition     = keys(fabric_workspace_role_assignment.contributors) == ["test/22222222-2222-2222-2222-222222222222"]
    error_message = "Cada persona debe recibir el rol solo en el entorno indicado."
  }

  assert {
    condition     = alltrue([for a in fabric_workspace_role_assignment.contributors : a.role == "Contributor" && a.principal.type == "User"])
    error_message = "El rol debe ser Contributor y la identidad, una persona."
  }
}

run "colaboradores_en_un_entorno_que_no_existe" {
  command = plan

  variables {
    contributors = { prod = ["22222222-2222-2222-2222-222222222222"] }
  }

  expect_failures = [var.contributors]
}
