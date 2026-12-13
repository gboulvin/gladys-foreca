# Foreca

Previsión meteorológica Foreca en Gladys: condiciones actuales y previsión de hoy para su ubicación, leídas de la nube de Foreca.

## Instalación

En Gladys, abra **Integraciones** y después la tienda de integraciones externas. Busque **Foreca** y haga clic en **Instalar**.

## Configuración

1. Cree una cuenta gratuita en [developer.foreca.com](https://developer.foreca.com/) y copie la clave de la página **My API** (el plan gratuito es solo para uso no comercial).
2. En la pestaña **Configuración**, introduzca la **clave de API**, la **latitud** y la **longitud** de su casa y la unidad de temperatura.
3. Haga clic en **Probar la clave de API** y guarde.

Los datos se actualizan cada 30 minutos por defecto (mínimo 15 minutos). Cada actualización consume 2 solicitudes; el plan gratuito permite 2000 al día.

## Uso

La integración crea un dispositivo por ubicación con temperatura, sensación térmica, humedad, presión, velocidad y dirección del viento, intensidad de precipitación, índice UV y estado del tiempo. Añádalos a sus paneles. Si cambia las coordenadas, se crea un dispositivo nuevo.

## Escenas y paneles

- **Disparador «Empieza a llover»**: se emite cuando la precipitación pasa de cero a positiva (variables: intensidad, probabilidad).
- **Disparador «Cambia el estado del cielo»**: se emite cuando Foreca indica otro estado (variables: estado, estado anterior, temperatura).
- **Acción «Actualizar la previsión»**: lee Foreca ahora y devuelve temperatura, estado y probabilidad de lluvia.
- **Widget «Previsión Foreca»**: temperatura y humedad en directo, estado, rango de hoy, prob. de lluvia y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-foreca/issues).
