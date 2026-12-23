title: ¿Qué es NFC? Guía clara sobre la comunicación de campo cercano
seoTitle: ¿Qué es NFC y cómo funciona? Guía completa
description: ¿Qué es NFC y cómo funciona? Guía clara sobre la comunicación de campo cercano: alcance, chips, celulares compatibles, seguridad y usos diarios.
imageAlt: Celular acercado a un lector NFC sin contacto
keywords: qué es NFC, comunicación de campo cercano, cómo funciona NFC, significado NFC, celular con NFC
---
Seguramente hoy ya usaste NFC sin darte cuenta. Cada vez que pagas con Apple Pay o Google Wallet, pasas una tarjeta de transporte o abres la habitación de un hotel con tu celular, ocurre una pequeña conversación por radio en una fracción de segundo. Esa conversación se llama **comunicación de campo cercano**, o NFC (*Near Field Communication*).

Esta guía explica qué es el NFC, cómo funciona, qué puede y qué no puede hacer, y por qué se convirtió en una de las tecnologías más útiles de tu celular, incluso para compartir tus datos de contacto con un solo toque.

:::takeaways
- NFC es una tecnología inalámbrica de corto alcance que funciona a unos 4 cm o menos.
- Opera a 13.56 MHz y está estandarizada por la norma ISO/IEC 18092 y las especificaciones del NFC Forum.
- Las etiquetas NFC pasivas no tienen batería: el celular les da energía durante el toque.
- Prácticamente todos los iPhone y Android modernos pueden leer etiquetas NFC.
- El NFC hace posibles los pagos, el transporte, el control de acceso y las tarjetas de presentación NFC.
:::

## ¿Qué significa NFC?

NFC son las siglas en inglés de **Near Field Communication**, es decir, comunicación de campo cercano. La clave está en “cercano”: a diferencia del Wi-Fi o el Bluetooth, que están diseñados para alcanzar toda una habitación, el NFC solo funciona cuando dos dispositivos están casi tocándose. En la práctica, eso significa unos 4 centímetros.

Esa limitación es una ventaja, no un defecto. Como tienes que acercar tu celular a propósito, cada interacción NFC es una acción intencional. Nadie paga un café por accidente desde el otro lado de la cafetería.

## ¿Cómo funciona el NFC?

El NFC se basa en una tecnología más antigua llamada RFID (identificación por radiofrecuencia). Ambas usan ondas de radio, pero el NFC se limita a una sola frecuencia, **13.56 MHz**, y agrega reglas para que dos dispositivos intercambien datos de forma estándar.

Esto es lo que pasa durante un toque:

1. La antena NFC de tu celular genera un pequeño campo electromagnético.
2. Cuando una etiqueta o tarjeta NFC entra en ese campo, se induce una pequeña corriente en la bobina de su antena.
3. Esa corriente alimenta el chip de la etiqueta, que envía sus datos guardados al celular.
4. Tu celular lee los datos y decide qué hacer: abrir una página web, iniciar un pago o guardar un contacto.

Todo el intercambio suele tardar menos de medio segundo. Como la etiqueta obtiene su energía del lector, **las etiquetas NFC pasivas nunca necesitan batería ni carga**. Por eso una tarjeta de presentación o un sticker NFC puede durar años.

### Los tres modos del NFC

Los dispositivos NFC pueden funcionar de tres formas:

| Modo | Qué ocurre | Ejemplo cotidiano |
| --- | --- | --- |
| Lector/escritor | El celular lee o escribe datos en una etiqueta pasiva | Tocar una tarjeta de presentación NFC o un póster inteligente |
| Emulación de tarjeta | El celular se comporta como una tarjeta sin contacto | Apple Pay, Google Wallet, pases de transporte |
| Punto a punto | Dos dispositivos activos intercambian datos | El antiguo Android Beam (ya retirado) |

Para las tarjetas de presentación NFC solo importa el primer modo: tu celular lee un pequeño chip que guarda un enlace.

## ¿De dónde viene el NFC?

El NFC fue desarrollado por Sony y Philips (hoy NXP Semiconductors) a principios de los años 2000. En 2004, Nokia, Philips y Sony fundaron el **NFC Forum**, el grupo de la industria que sigue publicando las especificaciones técnicas que mantienen compatibles a etiquetas y celulares. Android incorporó NFC con el Nexus S en 2010, y Apple permitió que las apps del iPhone leyeran etiquetas NFC en 2017; después agregó la lectura automática en segundo plano a partir del iPhone XS. Consulta la cronología completa en nuestra [historia del NFC](@post:nfc-history).

## ¿Para qué se usa el NFC?

Hoy el NFC aparece en más lugares de los que imaginas:

- **Pagos sin contacto:** tarjetas de crédito con el símbolo de ondas, Apple Pay, Google Wallet y Samsung Wallet.
- **Transporte:** sistemas de pago al abordar, como OMNY en Nueva York, que aceptan celulares y tarjetas sin contacto.
- **Control de acceso:** credenciales de oficina, llaves de hotel y llaves digitales de auto.
- **Autenticación de productos:** artículos de lujo, vinos y tenis con etiquetas que prueban que son originales.
- **Marketing inteligente:** pósters, empaques y exhibidores que abren una página web.
- **Tarjetas de presentación digitales:** una tarjeta con chip NFC que abre tu perfil de contacto.

Encuentra más ejemplos en nuestra guía de [usos cotidianos del NFC](@post:nfc-uses).

[[cta]]

## ¿Es seguro el NFC?

El corto alcance del NFC es su mayor ventaja de seguridad. Para leer una etiqueta, un dispositivo tiene que estar a pocos centímetros, lo que vuelve poco práctico el espionaje casual. Los sistemas de pago suman otra capa: Apple Pay y Google Wallet usan tokenización, así que tu número de tarjeta real nunca se comparte con el comercio, y el pago requiere tu rostro, tu huella o tu código.

Una etiqueta NFC sencilla, como la de una tarjeta de presentación, normalmente solo guarda un enlace web. No contiene contraseñas ni datos de pago, y **una etiqueta no puede instalar apps ni acceder a los archivos de tu celular**. Tu celular te muestra lo que la etiqueta quiere abrir, y tú decides si continúas.

:::note
Una etiqueta es tan confiable como el enlace que guarda. Trata un sticker NFC desconocido en un lugar público como tratarías un código QR desconocido: revisa la dirección antes de escribir cualquier dato personal. Lo explicamos a detalle en [¿se pueden hackear las tarjetas NFC?](@post:hacked)
:::

## ¿Mi celular tiene NFC?

Casi seguro que sí. Todos los iPhone desde el iPhone 7 pueden leer etiquetas NFC, y del iPhone XS en adelante leen etiquetas automáticamente, sin app, siempre que la pantalla esté desbloqueada. La mayoría de los Android vendidos en EE. UU. en los últimos años también incluyen NFC, normalmente activado de fábrica. Si tienes dudas, nuestra guía sobre [cómo activar el NFC](@post:turn-on-nfc) te lleva paso a paso en ambos sistemas.

## NFC vs. códigos QR vs. Bluetooth

El NFC suele compararse con los códigos QR y el Bluetooth. Se parecen, pero cada uno está hecho para algo distinto:

- **Los códigos QR** necesitan una cámara y línea de visión, pero funcionan en casi cualquier smartphone. Lee [NFC vs. código QR](@post:nfc-vs-qr).
- **El Bluetooth** conecta dispositivos a varios metros para transmisiones continuas como el audio. Lee [NFC vs. Bluetooth](@post:nfc-vs-bluetooth).
- **El NFC** gana en acciones instantáneas, intencionales y de un solo toque a corta distancia.

Por eso las mejores tarjetas de presentación NFC incluyen ambos: un chip NFC para la experiencia de un toque y un código QR impreso como respaldo universal.

## Cómo usan esta tecnología las tarjetas de presentación NFC

Una tarjeta de presentación NFC se ve como una tarjeta normal, pero lleva dentro un pequeño chip y una antena. El chip guarda un enlace a tu perfil digital. Cuando alguien toca la tarjeta con su celular, el perfil se abre en su navegador, donde puede guardar tu contacto, llamarte, escribirte, visitar tu sitio web o agendar una reunión. Conoce más en nuestra guía de [tarjetas de presentación NFC](@post:nfc-business-card).

Como la tarjeta solo guarda un enlace, puedes cambiar todo en tu perfil, desde tu puesto hasta tu teléfono, sin reimprimir nada. Con TapNoir editas tu perfil desde la plataforma web, y todas las tarjetas que ya entregaste apuntan al instante a la versión actualizada.

## En resumen

El NFC es una forma de corto alcance, sin batería e intencional para que los dispositivos intercambien pequeñas cantidades de datos. Ya procesa miles de millones de pagos y viajes en transporte, y es ideal para todo lo que debe ocurrir con un toque deliberado. Para los profesionales, eso lo vuelve perfecto para compartir datos de contacto: una tarjeta, un toque, y la persona que acabas de conocer tiene todo lo que necesita.

¿Listo para aprovechar el NFC? Compara la [tarjeta de presentación NFC de PVC](@classic) a todo color y la [tarjeta NFC metálica](@metal) negro mate, ambas con perfil digital incluido y envío gratis en todo EE. UU.
---faq
Q: ¿Qué significa NFC en mi celular?
A: NFC significa comunicación de campo cercano. Permite que tu celular lea etiquetas y tarjetas NFC y haga pagos sin contacto cuando está a unos 4 cm de otro dispositivo NFC.
Q: ¿El NFC gasta mucha batería?
A: No de forma notable. El NFC usa muy poca energía y solo activa su campo brevemente para buscar etiquetas cercanas. Dejarlo encendido casi no afecta la duración de la batería.
Q: ¿El NFC funciona sin internet?
A: Sí. El toque funciona sin internet. Pero si la etiqueta guarda un enlace web, como una tarjeta de presentación NFC, el celular necesita datos o Wi-Fi para abrir la página.
