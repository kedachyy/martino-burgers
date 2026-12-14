# Club Martino — alcance inicial (propuesta)

Estado: diseño inicial; no activar en producción ni recopilar datos reales todavía.

## Objetivo
Permitir que un cliente se inscriba desde la web de Martino Burgers, agregue su tarjeta a Apple Wallet o Google Wallet y acumule sellos por compras verificadas por el personal.

## Reglas provisionales para validar con Martino
- Una compra elegible = 1 sello.
- 8 sellos = 1 recompensa.
- El personal registra cada compra escaneando el QR único del socio desde un panel privado.
- El canje de la recompensa debe registrarse y no puede repetirse.
- El personal no debe poder sumar sellos sin autenticarse; cada operación guarda fecha, usuario operador y referencia.
- No habilitar autoacumulación desde el teléfono del cliente.

## Experiencia del cliente
1. Entra a “Club Martino”.
2. Consulta las reglas y el aviso de privacidad.
3. Se registra con los datos mínimos necesarios y verifica el medio de contacto.
4. Recibe un identificador/QR individual.
5. Agrega el pase a Apple Wallet o Google Wallet.
6. Consulta el progreso y las condiciones de la recompensa.

## Arquitectura propuesta
- Mantener GitHub Pages como frontend estático.
- Usar Supabase (Postgres, Auth y Edge Functions) para socios, sellos, canjes y operaciones autenticadas.
- Generar y actualizar pases desde funciones de servidor.
- Google Wallet: requiere cuenta de emisor, API habilitada y acceso de publicación para emitir pases a usuarios finales.
- Apple Wallet: requiere Pass Type ID y certificado de pase para firmar y distribuir archivos .pkpass.
- Guardar certificados, claves y secretos solo en el servidor; nunca en JavaScript del navegador ni en GitHub.
- Diseñar el sistema para que el QR contenga un identificador opaco, no datos personales ni un número secuencial predecible.

## Modelo de datos inicial
- members: id, nombre, contacto verificado, fecha de alta, estado y consentimiento.
- loyalty_accounts: member_id, sellos actuales, estado.
- stamp_events: member_id, operador_id, fecha, tipo (suma/reverso), referencia y motivo.
- rewards: definición de recompensa y condiciones.
- redemptions: member_id, reward_id, operador_id, fecha y estado.
- staff_users: usuarios autorizados y rol.

## Seguridad y privacidad
- Políticas de acceso por rol y Row Level Security.
- El cliente solo consulta su propia tarjeta y saldo.
- El personal requiere autenticación y permisos explícitos.
- Validar del lado del servidor cada sello y canje; usar operaciones idempotentes y bitácora.
- Recoger solo los datos necesarios, publicar aviso de privacidad y definir retención/eliminación.
- No almacenar datos de pago: el programa registra fidelización, no procesa pagos.

## Fases
1. Confirmar reglas comerciales y datos del responsable del programa.
2. Crear proyecto y políticas de Supabase.
3. Construir registro, tarjeta web y panel de personal con QR.
4. Probar acumulación/canje en entorno de prueba.
5. Tramitar credenciales de Apple y Google Wallet e integrar pases.
6. Piloto cerrado con personal; luego activar públicamente con autorización de Martino.

## Pendientes antes de producción
- Confirmar que Martino aprueba el programa, el umbral de 8 compras y la recompensa exacta.
- Definir qué compras califican, exclusiones, vigencia y tratamiento de devoluciones.
- Confirmar quién administrará Supabase, Google Wallet Issuer y Apple Developer.
- Obtener textos legales y autorización para usar la marca.
