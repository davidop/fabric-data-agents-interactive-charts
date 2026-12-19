<p align="center"><img src="assets/banners/social-preview.png" alt="De los datos a la acción: gráficos interactivos con Fabric. Pregunta en Copilot y explora la respuesta en un gráfico, sin salir de la conversación. Data Agents, MCP Apps y Microsoft 365 Copilot. Fabric Christmas Presents 2026, David Oliva y Érika Cepeda" width="100%"/></p>
<p align="center">
<a href="https://github.com/davidop/fabric-data-agents-interactive-charts/actions/workflows/pages.yml"><img alt="Estado del workflow pages" src="https://github.com/davidop/fabric-data-agents-interactive-charts/actions/workflows/pages.yml/badge.svg"/></a>
<a href="https://github.com/davidop/fabric-data-agents-interactive-charts/actions/workflows/validate.yml"><img alt="Estado del workflow validate" src="https://github.com/davidop/fabric-data-agents-interactive-charts/actions/workflows/validate.yml/badge.svg"/></a>
<a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-0e5a3e?style=flat-square"/></a>
<img alt="Terraform 1.8 o posterior" src="https://img.shields.io/badge/Terraform-1.8%2B-844fba?style=flat-square"/>
<img alt="Python 3.12" src="https://img.shields.io/badge/Python-3.12-3776ab?style=flat-square"/>
<img alt="Datos sintéticos" src="https://img.shields.io/badge/datos-SINT%C3%89TICOS-b7791f?style=flat-square"/>
</p>

# 🎅🏻 Fabric Christmas Presents

## De los datos a la acción · Gráficos interactivos con Fabric Data Agents y Copilot

Repositorio de la sesión **Fabric Christmas Presents 2026**, presentada por **David Oliva** y **Érika Cepeda** en Fabric User Group España.

Un **Fabric Data Agent** responde en lenguaje natural y puede mostrar gráficos dentro de Fabric. El problema que aborda esta sesión es cómo llevar una respuesta comprobable y una experiencia interactiva hasta Microsoft 365 Copilot, cuando el gráfico nativo del agente no llega por sí solo a ese cliente.

La pieza que conecta la solución es un servidor MCP propio. Recibe solo la pregunta, puede consultar el Data Agent con la identidad de quien pregunta y entrega a Copilot un gráfico validado con **MCP Apps**.

La demo enseña el mismo Data Agent, `da_ventas`, dos veces en Microsoft 365 Copilot: publicado directamente, responde con texto y tablas, y a veces Copilot improvisa un gráfico con cifras que escribe el modelo; a través del servidor MCP, con el gráfico interactivo y los datos comprobados. Las dos vías usan el agente real sobre una capacidad F2, que se pausa entre usos: con ella pausada, ninguna responde.

<table>
<tr>
<td width="50%" align="center">
<img src="slides/assets/david-oliva.webp" height="152" alt="Retrato de David Oliva"/><br/>
<strong>David Oliva</strong><br/>
Modelo semántico, DAX y recorrido de Fabric a MCP
</td>
<td width="50%" align="center">
<img src="slides/assets/erika-cepeda.webp" height="152" alt="Retrato de Érika Cepeda"/><br/>
<strong>Érika Cepeda</strong><br/>
Experiencia en Copilot, exploración y comprobación
</td>
</tr>
</table>

<div align="center">

[**VISIÓN GENERAL**](#visión-general) · [**INICIO RÁPIDO**](#pruebalo-sin-fabric) · [**ESCENARIO**](#escenario-de-la-sesión) · [**DOCUMENTACIÓN**](#documentación)

<a href="https://davidop.github.io/fabric-data-agents-interactive-charts/"><strong>▶ ABRIR PRESENTACIÓN INTERACTIVA</strong></a> ·
<a href="assets/presentation/De_los_datos_a_la_accion_Fabric_Christmas_Presents_2026.pptx">PowerPoint con notas</a>

</div>

> [!IMPORTANT]
> **Comprobado con una persona y un intento por pregunta.** El 19 de diciembre de 2026 el gráfico se vio en Microsoft 365 Copilot con los datos del Data Agent real y la identidad de quien preguntaba. Falta probarlo con varias personas y roles. Consulta [qué está comprobado](#qué-está-comprobado).

> [!NOTE]
> **Ejemplo de la comunidad, no un repositorio oficial de Microsoft.** Los datos de ventas de Contoso Retail son **sintéticos**.

## 🎁 La historia detrás de los datos

Como metáfora navideña de la charla, Papá Noel necesita transformar datos de ventas en decisiones: si solo dispone de una llamada antes de Navidad, necesita distinguir dónde mirar primero y qué pregunta hizo cambiar los resultados.

Ese reto se aterriza en **Contoso Retail**, una empresa ficticia con datos sintéticos de 2025. La pregunta que guía el caso es: **«¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?»**.

La sesión usa noviembre para distinguir:

- el nivel más bajo del margen;
- la región que más margen ha perdido desde octubre;
- y qué comprobaciones hacen falta antes de convertir una cifra de un gráfico en una decisión.

Las cifras de la presentación se calculan directamente del CSV. Las de la demo las calcula el Data Agent real.

<br/>

## Elige tu recorrido

<table>
<tr>
<td width="25%" align="center">
<a href="https://davidop.github.io/fabric-data-agents-interactive-charts/"><strong>🎁 Explora la demo</strong></a><br/>
Presentación publicada y recorrido de la sesión
</td>
<td width="25%" align="center">
<a href="https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta"><strong>📊 Visualizaciones interactivas</strong></a><br/>
Gráficos y tablas con datos sintéticos
</td>
<td width="25%" align="center">
<a href="docs/architecture/ARCHITECTURE.md"><strong>🧠 Entiende la solución</strong></a><br/>
Arquitectura, piezas y contratos
</td>
<td width="25%" align="center">
<a href="#pruebalo-sin-fabric"><strong>💻 Developer Zone</strong></a><br/>
Pruebas en local, requisitos y comandos
</td>
</tr>
<tr>
<td width="25%" align="center">
<a href="docs/CAPABILITIES.md"><strong>☁️ Integración con Fabric</strong></a><br/>
Capacidades, límites y validaciones
</td>
<td width="25%" align="center">
<a href="#despliega-la-parte-de-fabric"><strong>💰 Control de costes</strong></a><br/>
Requisitos cloud, pausa y limpieza
</td>
<td width="25%" align="center">
<a href="docs/demo/GRABACION.md"><strong>🎤 Materiales de la sesión</strong></a><br/>
Guion, grabación y plan alternativo
</td>
<td width="25%" align="center">
<a href="#guía-de-documentos"><strong>📚 Documentación técnica</strong></a><br/>
Especificación, seguridad y decisiones
</td>
</tr>
<tr>
<td colspan="4" align="center">
<strong>🎅🏻 Santa's Data Lab</strong><br/>
Conviértete en el analista de datos de Papá Noel y explora seis misiones empresariales mediante visualizaciones interactivas, datos sintéticos y respuestas preparadas, sin necesidad de activar Fabric.<br/>
<a href="https://davidop.github.io/fabric-data-agents-interactive-charts/santas-data-lab.html">Abrir el laboratorio</a> ·
<a href="docs/review/erika-session-materials/">Materiales de revisión de la sesión</a><br/>
<small>Recurso educativo, no la demo de la sesión: usa respuestas preparadas con los datos sintéticos y no consulta ningún agente. La demo usa el Data Agent real. Ejecución local: <code>python3 -m http.server 8000 --directory slides</code> y abre <code>http://127.0.0.1:8000/santas-data-lab.html</code>. No consulta un agente real.</small>
</td>
</tr>
</table>

<a id="pruebalo-sin-fabric"></a>
## 🚀 Pruébalo sin Fabric

Sin una capacidad de Fabric activa puedes recorrer la presentación y pasar todas las pruebas. La demo no: el servidor MCP no tiene respuestas preparadas y solo responde con el Data Agent real.

| Experiencia | Qué puedes hacer | Requisitos |
|---|---|---|
| [Presentación HTML publicada](https://davidop.github.io/fabric-data-agents-interactive-charts/) | Recorrer la sesión sin instalar nada | Navegador |
| [Gráfico interactivo](https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta) | Elegir preguntas, cambiar visualización, ocultar series y ver la tabla | Navegador; datos sintéticos |
| Pruebas del servidor MCP y del widget | Comprobar la herramienta, la autenticación y el gráfico sin llamar a Entra ni a Fabric | Node.js 24 o posterior |

### Presentación HTML

No requiere compilación ni conexión a Fabric:

```bash
python -m http.server 8000 --directory slides
```

Abre `http://localhost:8000`. Los datos son sintéticos.

### Pruebas del servidor MCP y del widget

```bash
npm ci --prefix src/mcp-server
npm ci --prefix src/widget
npm test --prefix src/mcp-server
npm test --prefix src/widget
```

Las del servidor sustituyen Entra y el Data Agent por versiones en memoria. Las del widget lo abren en el navegador del equipo con un host de pruebas y respuestas calculadas del CSV, en [`src/widget/test/answers/`](src/widget/test/answers/). No es un modo de la demo.

### Validaciones locales

Con los requisitos de Python 3.12 y las dependencias declaradas:

```bash
python -m pip install -r requirements.txt
python scripts/sdd/validate_spec.py
python -m pytest

python scripts/sdd/deploy.py --environment test --dry-run
python scripts/sdd/smoke_test.py --environment test --dry-run
python scripts/sdd/publish_agent.py --environment test --dry-run

terraform -chdir=infra/terraform init -backend=false
terraform -chdir=infra/terraform test
terraform -chdir=infra/container-app init -backend=false
terraform -chdir=infra/container-app test
```

Los comandos de Terraform anteriores ejecutan comprobaciones locales con proveedores simulados; no sustituyen un despliegue real.

<br/>

## Estado de capacidades

Esta tabla resume el alcance del repositorio; [docs/CAPABILITIES.md](docs/CAPABILITIES.md) mantiene el detalle técnico y sus fuentes.

| Tipo | Alcance |
|---|---|
| **Verificado localmente** | Validación SDD, pruebas del repositorio, pruebas del servidor MCP y del widget, y dry-runs declarados |
| **Datos sintéticos** | Presentación HTML y sus gráficos, calculados del CSV |
| **Comprobado contra Fabric y Copilot** | El Data Agent desplegado y publicado (V01 a V03) y, el 19 de diciembre de 2026, el gráfico en Copilot con sus datos y la identidad de una persona (V04 en parte) |
| **Pendiente** | Varias personas con roles distintos (V05), diez intentos por pregunta (V04) y Teams (V07) |

La presentación y las pruebas no necesitan una capacidad de Fabric activa. La demo, sí.

## Visión general

### Arquitectura de la solución

<img alt="La persona pregunta en Microsoft 365 Copilot, que pasa la pregunta a un servidor MCP propio. El servidor consulta el Data Agent de Microsoft Fabric, que lanza DAX sobre el modelo semántico, y este lee el Lakehouse. Los datos vuelven al servidor, que valida el contrato, y Copilot muestra el gráfico" src="assets/presentation/arquitectura.png" width="100%"/>

La pieza amarilla es la única que hay que construir. Si los datos no cumplen el contrato, Copilot muestra el texto del agente y el motivo, sin gráfico.

Copilot pasa la pregunta, nunca las cifras. Si un modelo de lenguaje tuviera que copiarlas para dibujar el gráfico, podría cambiar una sin que nadie lo notara. El razonamiento de esta y otras decisiones está en el [plan técnico](specs/001-graficos-conversacionales/plan.md#decisiones).

### Dónde se puede ver un gráfico hoy

| Vía | Fabric | Microsoft 365 Copilot | Copilot Studio | Teams |
|---|---|---|---|---|
| Gráfico nativo del Data Agent | ✅ | ❌ | ❔ Por validar | ❌ |
| Gráfico con *code interpreter* | – | ✅ | ❔ Por validar | ✅ |
| **Widget de MCP Apps (esta demo)** | – | ✅ Con agente declarativo | ✅ | ❔ Por validar |
| Widget HTML de un bot propio | – | – | – | 🧪 Vista previa |

Es el resumen de la [matriz de capacidades](docs/CAPABILITIES.md), que incluye los matices y las fuentes oficiales, consultadas el 17 de diciembre de 2026. En Teams, el widget no funciona con agentes de Copilot Studio; con un agente declarativo está por validar.

### Tecnología de un vistazo

<table><tr>
<td align="center"><img src="assets/brand/fabric.svg" alt="Microsoft Fabric" height="42"/><br/>Microsoft Fabric</td>
<td align="center"><img src="assets/brand/terraform.svg" alt="Terraform" height="42"/><br/>Terraform</td>
<td align="center"><img src="assets/brand/python.svg" alt="Python" height="42"/><br/>fabric-cicd · Fabric CLI</td>
</tr></table>

| Pieza | Responsabilidad | Dónde | Estado |
|---|---|---|---|
| Terraform | Workspaces, capacidad y permisos | [`infra/terraform/`](infra/terraform/) | Hecho |
| Lakehouse y notebook | Convertir el CSV en un modelo en estrella | [`fabric-src/`](fabric-src/) | Hecho |
| Modelo semántico | Medidas en DAX, descripciones y un rol por región | [`fabric-src/sm_ventas.SemanticModel/`](fabric-src/sm_ventas.SemanticModel/) | Hecho |
| Data Agent | Responder preguntas de ventas, solo con el modelo semántico | [`fabric-src/da_ventas.DataAgent/`](fabric-src/da_ventas.DataAgent/) | Hecho |
| Scripts de despliegue | Validar, publicar, comprobar y activar el agente | [`scripts/sdd/`](scripts/sdd/) | Hecho |
| Servidor MCP | Consultar el Data Agent en nombre de quien pregunta y validar los datos | [`src/mcp-server/`](src/mcp-server/) | Hecho y probado en Copilot con el Data Agent real |
| Alojamiento para la sesión | El servidor MCP y su aplicación de Entra en Azure Container Apps | [`infra/container-app/`](infra/container-app/) | Hecho y desplegado para la sesión |
| Widget | Dibujar el gráfico interactivo dentro del chat | [`src/widget/`](src/widget/) | Hecho y visto en Copilot con datos reales |
| Agente declarativo | Llevar la herramienta a Microsoft 365 Copilot | [`src/m365-agent/`](src/m365-agent/) | Hecho y cargado en Copilot con inicio de sesión de Entra |

"Hecho" significa escrito y probado en local. La columna dice además qué se ha comprobado en real.

<br/>

## Reproducción y despliegue

Los procedimientos siguientes necesitan los servicios indicados. Para las pruebas en local, consulta [Pruébalo sin Fabric](#pruebalo-sin-fabric).

### Despliega la parte de Fabric

<details>
  <summary>Requisitos y pasos para un tenant real (probado hasta la publicación del agente el 18 de diciembre de 2026)</summary>

**Requisitos**

- Una capacidad de Fabric F2 o superior, de pago y activa, y permiso para asignarle workspaces. La de prueba no admite Data Agents. Si no la tienes, el paso 0 la crea.
- Copilot y Azure OpenAI activados en los ajustes del tenant de Fabric.
- Azure CLI con la sesión iniciada (`az login`).

La lista completa está en la [matriz de capacidades](docs/CAPABILITIES.md#requisitos-para-probarlo-de-verdad).

**0. Capacidad, si no tienes una**

Cuesta unos 0,35 € por hora mientras está encendida (F2, precio público de Spain Central del 18 de diciembre de 2026, sin IVA). Va en su propio grupo de recursos, para borrarla sin tocar nada más.

```bash
cd infra/fabric-capacity
cp terraform.tfvars.example terraform.tfvars   # indica quién la administra
terraform init
terraform plan -out capacity.tfplan
terraform apply capacity.tfplan
terraform output capacity_name                 # es el capacity_name del paso 1
cd ../..
```

Entre usos, páusala desde el portal de Azure o con Azure CLI. Mientras está pausada no cobra el cálculo, pero el agente no responde:

```bash
az resource invoke-action --action suspend --ids "$(terraform -chdir=infra/fabric-capacity output -raw capacity_id)"
az resource invoke-action --action resume --ids "$(terraform -chdir=infra/fabric-capacity output -raw capacity_id)"
```

Al terminar, `terraform destroy` en `infra/fabric-capacity` la borra.

**1. Infraestructura**

El proveedor de Fabric usa tu sesión de Azure CLI si defines `FABRIC_USE_CLI=true`.

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars   # indica tu capacidad
export FABRIC_USE_CLI=true
terraform init
terraform plan -out demo.tfplan
terraform apply demo.tfplan
cd ../..
```

**2. Artefactos**

```bash
python scripts/sdd/deploy.py --environment test
```

**3. Datos, tablas y modelo**

```bash
fab auth login --azure-cli
python scripts/sdd/smoke_test.py --environment test
```

`--azure-cli` reutiliza la sesión de `az login`. El notebook tarda unos minutos.

**4. Publicación del agente**

```bash
python scripts/sdd/publish_agent.py --environment test
```

Sin este último paso, el endpoint MCP del Data Agent no responde. El script muestra su dirección, que lleva IDs reales: no la subas al repositorio.

El agente solo admite el inglés, así que pregúntale en inglés. Para usarlo en Microsoft 365 Copilot sin el servidor de esta demo, vuelve a publicarlo desde el portal de Fabric marcando **Publish to Agent Store**.

Para borrarlo todo, ejecuta `terraform destroy` en `infra/terraform` y después en `infra/fabric-capacity`.

</details>

### Conecta el servidor MCP con tu Data Agent

El servidor pregunta a Fabric con la identidad de cada persona (*on-behalf-of*). Si falta algún dato de la configuración, no arranca. La aplicación de Entra que necesita, con el permiso `mcp.access`, el delegado `DataAgent.Execute.All` y su consentimiento, la crea Terraform: está en el [apartado de Copilot](#llévalo-a-microsoft-365-copilot).

<details>
  <summary>Arrancarlo en tu equipo (sin probar: la demo lo ejecuta en Azure Container Apps)</summary>

Copia `.env.sample` como `.env`, que Git ignora, y rellena la segunda parte con las salidas de Terraform (`entra_client_id`, `entra_tenant_id` y `entra_client_secret`). `PUBLIC_URL` es la dirección https pública por la que llega Copilot.

```bash
npm run build --prefix src/widget
node --env-file=.env src/mcp-server/src/main.ts
```

</details>

### Llévalo a Microsoft 365 Copilot

<details>
  <summary>Servidor con datos reales, aplicación de Entra y agente con inicio de sesión (probado el 19 de diciembre de 2026)</summary>

Necesitas el Data Agent publicado (pasos anteriores), una suscripción de Azure, permiso de administrador en Entra para el consentimiento y permiso para subir aplicaciones personalizadas. Todo lo que crea Terraform se borra con `terraform destroy`.

**1. Imagen del servidor**

1. En la pestaña **Actions**, ejecuta el workflow **image**. Al terminar, su resumen muestra el valor de `image` para Terraform.
2. Comprueba que la imagen es pública: la página del paquete debe abrirse sin iniciar sesión. Si la tuya es privada, [cambia su visibilidad](https://docs.github.com/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility). GitHub no permite volver a hacerla privada.

Para probarla antes en tu equipo, con Docker:

```bash
docker build -t graficos-mcp .
bash scripts/sdd/smoke_image.sh graficos-mcp
```

**2. Servidor y aplicación de Entra**

En `infra/container-app`, crea un archivo `fabric.tfvars`, que Git ignora:

```hcl
image = "ghcr.io/<propietario>/fabric-data-agents-interactive-charts@sha256:<resumen>"
name  = "graficos-ventas-fabric"
fabric = {
  data_agent_mcp_url = "<endpoint que muestra publish_agent.py>"
}
```

```bash
cd infra/container-app
terraform workspace new fabric
terraform plan -var-file=fabric.tfvars -out fabric.tfplan
terraform apply fabric.tfplan
```

Crea once recursos:
- **La aplicación de Entra**, que expone el permiso `mcp.access`, pide el delegado `DataAgent.Execute.All` de Power BI Service y acepta la dirección de retorno de Copilot.
- **Su secreto.** Queda en el estado local de Terraform, que Git ignora.
- **El consentimiento de administrador para todo el tenant**, sobre `mcp.access`, `DataAgent.Execute.All`, `openid` y `offline_access`. Así nadie ve una petición de permisos.
- **El servidor en modo `fabric`**, en su propio grupo de recursos. Recibe el secreto como secreto del contenedor.

**Coste:** con los precios públicos de Spain Central del 17 de diciembre de 2026, el servidor cuesta entre 0,47 y 1,65 € al día, sin IVA. Si la suscripción no ha gastado el [cupo gratuito del mes](https://learn.microsoft.com/azure/container-apps/billing), las primeras 100 horas no cuestan nada. El número de copias está limitado a una, pero el tráfico no tiene tope.

**3. Agente con inicio de sesión**

1. Copia `src/m365-agent/env/.env.dev.sample` como `.env.dev` y rellena `MCP_SERVER_URL`, `MCP_CLIENT_ID` y `ENTRA_TENANT_ID` con las salidas de Terraform.
2. Provisiona el agente pasando el secreto solo a ese comando:

   ```bash
   cd src/m365-agent
   SECRET_MCP_CLIENT_SECRET="$(terraform -chdir=../../infra/container-app output -raw entra_client_secret)" \
     npx @microsoft/m365agentstoolkit-cli@1.1.19 provision --env dev
   ```

   El paso `oauth/register` crea la configuración OAuth de Copilot y guarda su ID en `MCP_AUTH_ID`. Esa configuración no tiene proveedor de Terraform: se borra en el [portal para desarrolladores de Teams](https://dev.teams.microsoft.com/tools), en **OAuth client registration**.

   Antes, `npx @microsoft/m365agentstoolkit-cli@1.1.19 auth login m365` inicia sesión y `npx @microsoft/m365agentstoolkit-cli@1.1.19 doctor` indica si tu cuenta puede subir aplicaciones. Si no puede, un administrador debe activar **Upload custom apps** en el centro de administración de Teams, en **Teams apps > Setup policies**. La política **Global** afecta a todo el tenant: para limitar el cambio, crea otra y [asígnala solo a quien lo necesite](https://learn.microsoft.com/microsoftteams/teams-custom-app-policies-and-settings).

**4. Pregunta**

Abre [Microsoft 365 Copilot](https://m365.cloud.microsoft/chat), elige **Gráficos de ventas** y haz una pregunta, en español o en inglés: el agente la pasa en inglés, el único idioma que admite el Data Agent. La primera vez:
1. Pulsa **Iniciar sesión** y elige tu cuenta.
2. Pulsa **Permitir**.

Cada respuesta tarda entre 20 y 60 segundos.

Para comparar, publica también `da_ventas` en la Agent Store desde el portal de Fabric (**Publish to Agent Store**) y hazle la misma pregunta: responde con texto y tablas, y a veces Copilot improvisa un gráfico por su cuenta.

**5. Compártelo, si hace falta**

Con los pasos anteriores, el agente queda instalado solo para tu cuenta y Microsoft no deja compartirlo. Para que otra persona del mismo tenant lo use, instálalo como agente compartido (probado el 18 de diciembre de 2026, con el agente de entonces):

1. En `src/m365-agent/m365agents.yml`, cambia `version: v1.11` por `version: v1.12` y sustituye el paso `teamsApp/extendToM365` por este:

   ```yaml
     - uses: copilotAgent/publish
       with:
         appPackagePath: ./appPackage/build/appPackage.${{TEAMSFX_ENV}}.zip
         scope: shared
       writeToEnvironmentFile:
         titleId: M365_TITLE_ID
         appId: M365_APP_ID
         shareLink: SHARE_LINK
   ```

2. Sube `version` en `manifest.json`, repite `provision` y compártelo:

   ```bash
   npx @microsoft/m365agentstoolkit-cli@1.1.19 provision --env dev
   npx @microsoft/m365agentstoolkit-cli@1.1.19 share --env dev --scope users --email persona@tu-tenant.onmicrosoft.com
   ```

3. Envía a esa persona el enlace que queda en `SHARE_LINK`, dentro de `.env.dev`. Necesita licencia de Copilot y pulsar **Permitir** la primera vez.

Así se crea un agente nuevo, con otro enlace, y el anterior sigue instalado en tu cuenta. Para no tener dos con el mismo nombre, desinstala el anterior con el `M365_TITLE_ID` que tenía antes del cambio:

```bash
npx @microsoft/m365agentstoolkit-cli@1.1.19 uninstall -i false --mode title-id --title-id <M365_TITLE_ID anterior>
```

No uses `--mode manifest-id`: borraría también la aplicación que comparten los dos.

**6. Recoge**

```bash
npx @microsoft/m365agentstoolkit-cli@1.1.19 uninstall -i false --mode title-id --title-id <M365_TITLE_ID>
cd ../../infra/container-app
terraform workspace select fabric
terraform destroy -var-file=fabric.tfvars
terraform workspace select default
```

Después, borra la configuración OAuth en el portal para desarrolladores de Teams.

Si el gráfico no aparece, escribe `-developer on` en el chat para ver qué ha ocurrido y consulta la [guía de problemas](https://learn.microsoft.com/plugins/plugin-mcp-apps-troubleshooting).

</details>

> [!WARNING]
> Las pruebas en local no cuestan nada, pero una capacidad de Fabric de pago por uso factura mientras está activa. Consulta los [precios de Microsoft Fabric](https://azure.microsoft.com/pricing/details/microsoft-fabric/) y pausa la capacidad cuando termines.

<br/>

## Escenario de la sesión

**Contoso Retail** vende cinco productos en cuatro regiones. Sus ventas de 2025 están en Fabric, pero para ver una tendencia hay que abrir un informe, y no hay un informe para cada pregunta.

| | Pregunta de la demo | Qué se ve |
|---|---|---|
| **1** | ¿Cómo evolucionaron los ingresos mes a mes en 2025? | Línea: diciembre dobla a enero |
| **2** | Compara los ingresos de 2025 por región. | Columnas: Madrid va primera |
| **3** | Desglosa los ingresos de cada región por producto. | Columnas apiladas, con series que se pueden ocultar |
| **4** | ¿Qué peso tiene cada producto en los ingresos? | Circular: el portátil supone el 57 % |
| **5** | ¿Cómo evolucionó el porcentaje de margen de cada región mes a mes? | Líneas: en noviembre baja en las cuatro regiones |
| **6** | ¿Qué ventas tendremos en 2027? | Ningún gráfico: el agente no tiene previsiones |

**La decisión:** en noviembre subieron los ingresos y bajó el porcentaje de margen. ¿Repetirías la campaña?

### Qué te puedes llevar a tu equipo

<details>
  <summary>Cuatro ideas que no dependen de esta demo</summary>

  - **Empieza por el modelo semántico** <br/> Con las mismas ventas, el margen es del 32,5 % si se calcula sobre el total y del 40,9 % si se promedian los porcentajes de cada venta. El gráfico de la cifra equivocada convence igual.

  - **No dejes que el chat copie las cifras** <br/> La herramienta debe recibir la pregunta y buscar los datos por su cuenta.

  - **Si los datos no son válidos, no dibujes** <br/> Es mejor explicar por qué no hay gráfico que completar los huecos.

  - **Comprueba el canal antes de prometerlo** <br/> Que un gráfico se vea en Fabric no significa que se vea en Copilot o en Teams.

</details>

<br/>

## Documentación

### Seguridad

- El modelo semántico tiene un rol por región, pero **esos roles no se aplican a quien puede editar el modelo**. Pruébalos con personas que solo tengan permiso de lectura.
- Con Direct Lake e inicio de sesión único, cada persona necesita leer los datos en OneLake y podría consultarlos sin pasar por el modelo. Microsoft recomienda [reglas en OneLake o una conexión con identidad fija](https://learn.microsoft.com/fabric/fundamentals/direct-lake-security-integration). Esa conexión todavía no está configurada en este repositorio.
- El servidor MCP consulta Fabric **con la identidad de quien pregunta**. No tiene una identidad compartida, no guarda tokens y no reenvía el que recibe: lo canjea por otro para Fabric.
- Al preguntar desde fuera de Fabric, la respuesta puede salir de su [límite de cumplimiento o de la región](https://learn.microsoft.com/fabric/data-science/data-agent-tenant-settings).
- La validación rechaza cualquier identificador de entorno en `fabric-src/`. Las credenciales nunca van en archivos del repositorio.

El detalle, con los riesgos que quedan, está en [Seguridad](docs/SECURITY.md).

### Guía de documentos

| Documento | Para qué sirve |
|---|---|
| [Matriz de capacidades](docs/CAPABILITIES.md) | Qué permite hoy cada plataforma, con fuentes y contradicciones |
| [Especificación](specs/001-graficos-conversacionales/spec.md), [plan](specs/001-graficos-conversacionales/plan.md) y [tareas](specs/001-graficos-conversacionales/tasks.md) | Qué se construye, cómo y qué falta por verificar |
| [Arquitectura](docs/architecture/ARCHITECTURE.md) | Qué piezas hay y qué se pasan unas a otras |
| [Seguridad](docs/SECURITY.md) | Identidad, permisos, datos que salen de Fabric y riesgos |
| [Guion de la demo](docs/demo/RUNBOOK.md) | Preparación, preguntas, frases y plan B |
| [Guion de grabación](docs/demo/GRABACION.md) | Tomas, reparto, tiempos y qué comprobar antes de entregar |
| [Contrato ejecutable](specs/001-graficos-conversacionales/solution.yml) | Entornos, ítems, datos y preguntas de la demo |
| [ADR 0001](docs/adr/0001-libreria-de-graficos.md) | Por qué el widget dibuja con la librería de Fabric |
| [Presentación en HTML](slides/README.md) | Teclas, notas del orador, exportación a PDF y cómo editarla |

### Mapa del repositorio

```text
specs/001-graficos-conversacionales/   Especificación, plan, tareas y contrato ejecutable
docs/                                  Capacidades, seguridad, arquitectura, decisiones y guion de la demo
infra/terraform/                       Workspaces y permisos, con tests sobre un proveedor simulado
infra/container-app/                   El servidor MCP y su aplicación de Entra en Azure, para la sesión
fabric-src/                            Lakehouse, notebook, modelo semántico, Data Agent y parameter.yml
src/mcp-server/                        Servidor MCP y contrato del gráfico
Dockerfile                             Imagen del servidor con el widget empaquetado
src/widget/                            Gráfico interactivo y su host de pruebas
src/m365-agent/                        Agente declarativo para Microsoft 365 Copilot
scripts/data/                          Generador de ventas, datos de la presentación y comprobación del margen
scripts/sdd/                           Validación, despliegue, comprobación y publicación del agente
tests/                                 Tests de los datos, la validación, el despliegue, el agente y la presentación
data/raw/                              Ventas sintéticas
slides/                                Presentación en HTML, publicada en GitHub Pages
assets/                                Presentación en PowerPoint, banner y logos
```

### Recursos relacionados

| Recurso | Descripción |
|---|---|
| [Fabric Data Agent](https://learn.microsoft.com/fabric/data-science/concept-data-agent) | Punto de partida de la documentación oficial |
| [Gráficos del Data Agent](https://learn.microsoft.com/fabric/data-science/data-agent-visuals) | Tipos de gráfico y limitaciones |
| [Data Agent como servidor MCP](https://learn.microsoft.com/fabric/data-science/data-agent-mcp-server) | El endpoint que consulta el servidor propio |
| [MCP Apps en agentes declarativos](https://learn.microsoft.com/plugins/plugin-mcp-apps) | Cómo mostrar una interfaz en Microsoft 365 Copilot |
| [Fabric as Code con SDD](https://github.com/davidop/fabric-as-code-sdd) | La sesión hermana, de la que sale la base de este repositorio |

<br/>

## Qué está comprobado

Última comprobación: 19 de diciembre de 2026.

- ✅ **En local:** validación, tests, dry-runs y Terraform con proveedores simulados.
- ✅ **Fabric real:** capacidad, workspaces, ítems y Data Agent desplegados y publicados con los scripts del repositorio (V01 a V03).
- ✅ **El gráfico con datos reales:** en Microsoft 365 Copilot, el servidor preguntó al Data Agent con la identidad de una persona y dibujó sus datos. Una persona y un intento por pregunta (V04 en parte).
- ⏳ **Pendiente:** diez intentos por pregunta (V04), varias personas con roles distintos (V05) y Teams (V07); consulta las [tareas de verificación](specs/001-graficos-conversacionales/tasks.md#verificación-contra-un-tenant-real).

Hasta el 19 de diciembre hubo también un servidor con respuestas preparadas. Se retiró: la demo solo usa el Data Agent real (D-28 del [plan](specs/001-graficos-conversacionales/plan.md#decisiones)). La matriz de capacidades está en [docs/CAPABILITIES.md](docs/CAPABILITIES.md).

<br/>

## Comentarios y mejoras

¿Tienes una duda, has encontrado un error o quieres proponer algo? [Abre una issue](https://github.com/davidop/fabric-data-agents-interactive-charts/issues). Si el cambio afecta al comportamiento, empieza por la especificación.

<br/>

## Avisos

Este proyecto es un ejemplo de comunidad de **David Oliva y Érika Cepeda**. No es un producto ni un ejemplo oficial de Microsoft, y no está pensado para producción. Contoso Retail es ficticia.

**Licencia:** [MIT](LICENSE) para el código y el [banner](assets/banners/social-preview.svg). La plantilla y la creatividad del evento, las fotos de los ponentes y los logotipos y marcas de terceros pertenecen a sus titulares y no están cubiertos por esa licencia.

<p align="center"><strong>Pregunta, explora y decide. 🎁</strong></p>
