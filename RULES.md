# Reglas y Pautas del Proyecto (ETHDocument)

Este archivo contiene las instrucciones, optimizaciones y errores comunes que deben tenerse en cuenta permanentemente como contexto global del proyecto.

## Optimización de Smart Contracts
- **Estructura de Almacenamiento:**
  - ❌ **NO** incluir campos booleanos como `bool exists` (es redundante).
  - ❌ **NO** usar mapeos separados como `mapping(bytes32 => bool) hashExists` para verificar existencia.
  - ✅ **Usar** verificaciones del tipo `documents[hash].signer != address(0)` para consultar la existencia de un registro (Ahorra ~39% de gas en storage y reduce slots).

## ⚠️ Errores Comunes a Evitar
- ❌ Hardcodear claves privadas en código público o commits.
- ❌ Subir carpetas como `lib/`, `cache/`, `out/` a git (asegurar un buen `.gitignore`).
- ❌ No validar entrada de usuario (validar en front y back/smart contract).
- ❌ Ignorar posible manejo de errores.
- ❌ No probar casos edge (casos inusuales, nulos o de límite) en los tests.
- ❌ Crear una UI no responsiva (debe ser adaptable a móviles y PC).
- ❌ Hacer commits sin mensaje descriptivo.
- ❌ Dejar código sin comentarios.
