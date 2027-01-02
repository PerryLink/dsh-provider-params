# dsh-provider-params

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Mapeo de parámetros LLM entre proveedores y reparación determinista de JSON para DeepSeek Harness: mapea 13 campos canónicos entre 11 proveedores y repara salidas JSON rotas de herramientas con trazabilidad completa de ediciones.**

> **Estado de fusión**: La lógica de reparación de parámetros de proveedores está programada para fusionarse en [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair); este repositorio independiente está cerrado a nuevas funciones.

![dsh-provider-params real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,688** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-provider-params); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-provider-params` mantiene una tabla de mapeo de 11 proveedores × 13 campos canónicos que cubre OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq y Azure OpenAI. Traduce los parámetros de solicitud desde los nombres de cable de origen a los nombres de destino e informa explícitamente los campos `mapped`, `dropped`, `added`, `adjusted` y `unknown`.

También proporciona `json_repair` para corregir de forma determinista saltos de línea sin escapar, comas finales, contenedores truncados y campos obligatorios faltantes en salidas de herramientas sin invocar un modelo ni fabricar valores de negocio.

## Inicio rápido

Instala el complemento en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

Verifica el registro y ejecuta la muestra incluida (mapeo OpenAI → Anthropic + reparación de JSON roto):

```bash
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## Capacidades principales

- **Mapeo de parámetros entre proveedores (`params_map`)**: Acepta nombres de cable de origen o nombres canónicos (incluido `generationConfig` de Google anidado o con puntos) y devuelve `mapped`, `dropped`, `added` (sin valores inventados), `adjusted` (solo recortes documentados, como `temperature` de ERNIE y Anthropic) y `unknown`.
- **Diferencia semántica de 13 filas (`params_compare`)**: Compara dos proveedores cualesquiera en los 13 campos como `same`, `renamed`, `removed`, `added` o `absent`.
- **Catálogo de proveedores (`params_vendors`)**: Lista los 11 proveedores y sus 13 campos con indicadores de soporte, obligatoriedad, rangos y notas.
- **Reparación determinista de JSON en 4 estrategias (`json_repair`)**: Ejecuta `escapeRepair`, `trailingComma`, `truncationClosure` y `fieldCompletion` en orden fijo (`1`–`64` pasos acotados) con validación opcional de subconjunto de JSON Schema y registros completos de auditoría `actions`.
- **Solo lectura en memoria pura (`R0`)**: Cero llamadas de red, cero escrituras de archivos y cero llamadas a LLM.

## Cómo funciona

![dsh-provider-params mapping and JSON repair flow](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **Compuertas de mapeo**: Comprueba conflictos de alias (`E_PARAMS_CONFLICT`), resuelve nombres de cable de destino (`dropped` si no se admite), aplica recortes de rango documentados (`adjusted`) y lista en `added` las claves obligatorias de destino que falten.
2. **Bucle acotado de reparación JSON**: Elimina bloques Markdown, analiza y, si falla, ejecuta hasta `max_steps` (`8` por defecto) correcciones deterministas de texto/estructura seguidas de validación opcional de subconjunto de esquema.
3. **Resultado auditable**: Devuelve cada decisión de mapeo y edición de reparación en línea sin tocar el disco.

![dsh-provider-params real test output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

`dsh-provider-params` registra cuatro herramientas de agente de solo lectura (`R0`):

| Herramienta | Riesgo | Propósito |
| --- | --- | --- |
| `params_map` | R0 | Mapear un objeto de parámetros de solicitud entre dos proveedores (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | Comparar 13 campos canónicos entre dos proveedores |
| `params_vendors` | R0 | Listar los 11 proveedores y las definiciones de campos |
| `json_repair` | R0 | Reparar de forma determinista JSON malformado con registro completo de acciones y marcadores de posición |

Los 10 parámetros y reglas de estrategia están documentados en [docs/configuration.md](docs/configuration.md).

## Configuración

No se necesitan claves de configuración de Schemastery; `cordis.patch.yml` inserta una sola fila y todas las opciones se pasan por llamada de herramienta. Consulta [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **En memoria pura (`R0`)**: Cero E/S de disco, cero acceso a red y cero llamadas a modelos.
- **Sin valores fabricados**: Las claves obligatorias de destino ausentes (como `max_tokens` de Anthropic) se informan en `added` sin inventar valores; `fieldCompletion` solo escribe marcadores `null` en objetos existentes.
- **Protección de subconjunto JSON Schema**: Acepta únicamente raíces `{` o `[` (`E_JSON_NOT_CONTAINER`) y rechaza palabras clave de esquema no admitidas (`E_JSON_SCHEMA_UNSUPPORTED`).
- **Estado de fusión**: El repositorio independiente está cerrado a nuevas funciones mientras la lógica se consolida en `dsh-param-repair`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Dependencias de ejecución**: Cero

## Extensiones y uso avanzado

- **Auditoría estricta de parámetros**: Pasa `strict: true` a `params_map` para que las claves no reconocidas fallen con `E_PARAMS_UNKNOWN_PARAM`.
- **Solución de problemas y compuertas**: Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) o ejecuta `pnpm run check` localmente para verificar las 36 pruebas y `ACCEPTANCE.csv`.

## Preguntas frecuentes

**¿Llama `params_map` directamente a las API de proveedores?**
No. Realiza únicamente mapeo de parámetros y reparación de JSON sin conexión en memoria.

**¿Por qué solo se recortan los valores de `temperature` de ERNIE y Anthropic?**
El recorte se aplica estrictamente donde la documentación del proveedor especifica límites duros (`0.01..1` para ERNIE, `0..1` para Anthropic) para evitar alterar silenciosamente valores sin restricción.

**¿Deberían los nuevos proyectos adoptar `dsh-provider-params` o `dsh-param-repair`?**
Los nuevos proyectos deben seguir [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair), en el que se está consolidando este paquete independiente.

## Ecosistema e interoperabilidad

`dsh-provider-params` forma parte de la familia de complementos PerryLink para DeepSeek Harness y se está fusionando en `dsh-param-repair`. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de complementos PerryLink.

## Desarrollo y licencia

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licenciado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
