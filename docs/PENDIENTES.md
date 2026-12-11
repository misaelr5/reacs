# Pendientes de Reac Studio

## Estado al 9 de noviembre de 2026

- Contacto elegido por Misael: sólo WhatsApp y email, sin formulario ni cuentas de Resend/Upstash. Los enlaces no envían mensajes automáticamente.
- API antigua retirada: `/api/contact` responde 410, sin llamar proveedores. El módulo de entrega anterior queda inactivo como referencia.
- Responsable informado: Misael Román Ledesma, en representación de Reac Studio; sin atribuir una forma societaria.
- Ubicación informada: Córdoba, Argentina; atención remota, sin dirección comercial abierta al público.
- Canal confirmado para privacidad: ledesma.rme@gmail.com.
- Política adaptada al contacto directo, tipografías locales y Analytics opcional. La fecha del documento es la de esta revisión local; no prueba publicación.

## Datos y revisión pendientes

- [ ] Incorporar el domicilio legal completo cuando el responsable lo confirme; no inventar ni publicar una dirección particular sin autorización.
- [ ] Definir y documentar plazos concretos de conservación y revisión de conversaciones comerciales.
- [ ] Revisar obligaciones, acuerdos con proveedores y transferencias de datos según el funcionamiento real del negocio. El texto actualizado no certifica cumplimiento legal completo.

## Medición y publicación

- [ ] Verificar GA4 en la cuenta real. Medir `whatsapp_click` y `email_click` como clics; no tratarlos como mensajes recibidos ni ventas.
- [ ] Verificar dominio/cobertura en Search Console y Bing después de publicar un build estable.
- [ ] Publicar sólo con autorización explícita y verificar rutas, sitemap, políticas y enlaces en producción.
- [ ] Si se contrata un email corporativo, comprobar recepción antes de reemplazar el Gmail confirmado; el canal de privacidad debe mantenerse según lo acordado.

## Piloto de captación

- Dirigir el tráfico de empresas de servicios a `/desarrollo-web`. Un enlace de campaña puede identificar su origen con `utm_source` y `utm_campaign`. Usar el caso de Travel Days como ejemplo de un sitio que organiza la oferta y facilita consultas.
- En GA4 revisar `whatsapp_click` y `email_click` por página, servicio, ubicación del enlace y campaña, cuando haya consentimiento. En Search Console revisar consultas e impresiones de `/desarrollo-web`.
- En REAC LEADS registrar las conversaciones recibidas, su origen si se conoce, si encajan con el servicio, si se envió propuesta y si cerraron. Comparar semanalmente estas etapas para decidir qué canal o página ajustar.

## Antecedentes

La documentación anterior del 7 de septiembre de 2026 registraba una integración Resend/Upstash pendiente y el despliegue `dpl_BEMKcRocSXy1zN6Ax4XLLvCUZR1B`. Ese registro es histórico y no acredita la publicación del rediseño actual. La preferencia de contacto directo reemplaza el plan de activar aquel formulario.
