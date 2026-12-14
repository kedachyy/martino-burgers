# Club Martino — diseño de implementación

Estado: diseño técnico inicial. No activar en producción ni recopilar datos reales hasta que Martino apruebe las reglas, la privacidad y la operación.

## Decisiones confirmadas para el prototipo
- Programa de sellos por compra.
- Una persona que consuma un producto elegible puede recibir 1 sello por compra, incluso si comparte una cuenta con otras personas (opción B elegida para el diseño; pendiente de aprobación de Martino).
- Una misma cuenta pagada puede asociarse a varios socios participantes; cada socio debe escanear su QR y recibir como máximo un sello por esa misma compra.
- Al llegar a 8 sellos, la cuenta queda con una recompensa disponible.
- El personal del restaurante valida la compra escaneando el QR del socio.
- El QR identifica la cuenta; escanearlo no suma automáticamente un sello.
- La recompensa concreta queda expresamente pendiente de definición y aprobación por Martino; no mostrar ni prometer un premio específico.

## Recorridos

### Cliente
1. Abre la sección Club Martino en la web.
2. Lee las condiciones y el aviso de privacidad.
3. Se registra con los datos mínimos aprobados por Martino y verifica su contacto.
4. El servidor crea la cuenta de fidelización y un token QR aleatorio, opaco y revocable.
5. Ve una tarjeta web con su progreso (0 a 8 sellos).
6. Puede agregar el pase a Apple Wallet o Google Wallet cuando estén configurados los emisores y certificados.
7. Consulta la recompensa disponible y su historial.

### Personal
1. Entra a un panel privado mediante cuenta individual.
2. Escanea el QR del socio con la cámara del dispositivo.
3. El servidor valida la sesión del empleado, el token QR, el estado del socio y las reglas vigentes.
4. El panel solicita una referencia de compra compartida por todos los participantes de esa cuenta (si no hay integración con caja, se genera una referencia interna controlada por el servidor) y confirma que la compra elegible ocurrió.
5. El panel permite registrar a cada participante de la misma cuenta, escaneando el QR individual de cada uno. El servidor registra como máximo un sello por socio y referencia de compra, y recalcula el progreso.
6. Al completar 8 sellos, marca una recompensa como disponible y actualiza la tarjeta.
7. Al entregar la recompensa, el empleado registra el canje; el servidor evita un segundo canje de la misma recompensa.

### Administrador
- Gestiona empleados y roles.
- Consulta socios, movimientos, recompensas y canjes.
- Puede corregir movimientos solo mediante reverso auditado, con motivo obligatorio; nunca borrar el historial.
- Puede suspender o revocar un QR comprometido.

## Reglas de negocio que deben aprobarse
- Qué productos/canales y valores mínimos califican como compra.
- Qué productos o consumo mínimo hacen elegible a cada participante.
- Confirmación de Martino de la regla de un sello por persona consumidora aunque comparta cuenta.
- Si una compra cancelada, devuelta o reembolsada revierte los sellos de todos los participantes.
- Confirmar el límite de un sello por socio y por referencia de compra.
- Vigencia de sellos y recompensas.
- Recompensa exacta por 8 sellos, exclusiones y disponibilidad.
- Si el cliente puede acumular otra ronda después de obtener la recompensa.
- Tratamiento de cuentas duplicadas y cambio de número.
- Proceso para clientes sin smartphone o sin Wallet.

## Arquitectura propuesta
- Frontend: conservar GitHub Pages para la web pública; añadir páginas de registro, tarjeta y panel de personal.
- Backend: Supabase (Postgres, Auth y Edge Functions) como opción propuesta, sujeta a aprobación y configuración de cuenta.
- Base de datos: reglas y saldos calculados en servidor; no confiar en valores enviados por el navegador.
- QR: token aleatorio de alta entropía, sin nombre, teléfono, saldo ni ID secuencial incrustado. Guardar solo hash del token cuando sea viable.
- Escáner: cámara web mediante navegador en HTTPS; ofrecer ingreso manual seguro como alternativa.
- Wallet: servicios de servidor para emitir/actualizar pases. Google Wallet requiere emisor/API y acceso de publicación; Apple Wallet requiere Pass Type ID y certificado para firmar pases.
- Secretos: claves de servicio, certificados y llaves privadas solo como secretos del backend; nunca en el repositorio ni en JavaScript público.

## Modelo de datos inicial

### members
- id (UUID), full_name, phone_normalized, email (opcional si se aprueba), contact_verified_at, status, consent_version, consented_at, created_at.

### loyalty_accounts
- id (UUID), member_id (único), status, created_at, updated_at.
- El saldo de sellos se deriva de los eventos válidos o se mantiene como contador transaccional protegido y reconciliable.

### qr_credentials
- id, member_id, token_hash, status, issued_at, revoked_at, last_used_at.
- Permite revocar y reemitir el QR sin cambiar el historial del socio.

### staff_users
- id vinculado a Auth, display_name, role (staff/manager/admin), active.

### stamp_events
- id, account_id, event_type (earn/reversal), quantity, order_reference (referencia interna compartida por todos los participantes de una misma cuenta), operator_id, reason, idempotency_key, created_at.
- Índice único compuesto para eventos earn sobre (account_id, order_reference), de modo que la misma compra pueda dar un sello a distintas cuentas de socios, pero nunca dos sellos al mismo socio por esa compra.
- Eventos inmutables; una reversión referencia el evento original.

### rewards
- id, name, description, stamps_required (8 inicialmente), active, terms_version.
- La descripción y tipo de premio quedan pendientes de aprobación.

### reward_issuances
- id, account_id, reward_id, status (available/redeemed/void), earned_at, redeemed_at, redeemed_by.
- Restricción para impedir doble canje.

### audit_log
- id, actor_id, action, target_type, target_id, metadata mínima, created_at.

## Seguridad y privacidad
- Row Level Security en todas las tablas expuestas.
- El cliente solo puede consultar su propia cuenta; no puede insertar ni modificar sellos, recompensas o canjes.
- Solo empleados autenticados y activos pueden registrar compras; los administradores tienen permisos separados.
- Todas las operaciones críticas pasan por funciones del servidor y transacciones atómicas.
- Usar idempotencia para evitar sellos duplicados por doble toque o reintento.
- Limitar intentos de escaneo y registrar actividad anómala.
- No incluir datos personales en el QR ni en el pase salvo que sean imprescindibles.
- Publicar aviso de privacidad, finalidad, responsable, canal de consultas y política de retención/eliminación conforme a la normativa aplicable en Colombia.
- No almacenar datos de tarjetas de pago ni procesar pagos.

## Fases de desarrollo
1. Cerrar reglas comerciales, premio y aprobación de Martino.
2. Crear proyecto backend de pruebas y configurar Auth, tablas, RLS y funciones.
3. Construir tarjeta web, registro y verificación de contacto.
4. Construir panel de personal, escáner QR y registro seguro de sellos.
5. Implementar canje, auditoría, límites y pruebas de abuso/doble registro.
6. Tramitar las cuentas y credenciales de Google Wallet y Apple Wallet; integrar pases y actualización de saldo.
7. Piloto interno con empleados y cuentas ficticias; revisar operación y privacidad.
8. Activar públicamente solo con autorización expresa de Martino.

## Criterios de aceptación del prototipo
- Un cliente no puede asignarse sellos desde el navegador ni manipulando peticiones.
- Un QR inválido, revocado o ajeno no permite registrar un sello.
- Un empleado no autenticado o desactivado no puede registrar compras.
- Repetir la misma petición no duplica el sello.
- Una referencia de compra puede asociarse a varios socios distintos, pero no puede generar dos sellos para la misma cuenta de fidelización.
- El octavo sello habilita una sola recompensa.
- Un canje no puede repetirse y queda auditado.
- El cliente solo ve su propia tarjeta.
- No hay claves privadas, service-role keys ni certificados en archivos públicos.

## Pendientes antes de producción
- Aprobación de Martino y definición exacta de recompensa y reglas comerciales.
- Confirmar datos del responsable y textos de privacidad.
- Confirmar quién será titular/administrador de Supabase, Google Wallet Issuer y Apple Developer.
- Autorizar el uso de marca y la publicación del programa.
