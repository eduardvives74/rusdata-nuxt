# Rusdata

Portal corporativo y catálogo de productos TI. Usa Nuxt 3, Vue y MongoDB, a partir de la base de Xercom.

## Vista previa local

```sh
docker compose up --build -d
```

Abre [Rusdata en localhost](http://localhost:3010). MongoDB carga seis productos de muestra, con precios y stock referenciales, al inicializar su volumen. El sitio escucha en la interfaz local y MongoDB usa la red interna de Compose. Usa datos ficticios para revisar el flujo.

Para detener la vista previa y conservar sus datos:

```sh
docker compose stop
```

## Configuración

`.env.example` documenta las variables de una instalación independiente. Para configurar los canales de atención real, proporciona `RUSDATA_SALES_EMAIL` y `RUSDATA_SALES_WHATSAPP` con los datos autorizados de Rusdata. La vista local de Compose usa su propia configuración de demostración.

## Despliegue en producción

El servidor comprueba `main` en GitHub cada minuto entre despliegues. Al detectar un commit nuevo, compila Nuxt en un directorio temporal y publica `.output` en `/var/www/rusdata.com.pe`. PM2 ejecuta el servidor de Nuxt en el puerto local `3010` y vuelve a la versión anterior si falla la comprobación de la portada o de la API del catálogo.

Las imágenes subidas permanecen en `/var/www/rusdata.com.pe/public/uploads`. MongoDB guarda los datos en `/var/lib/rusdata-mongo`, fuera del directorio de despliegue.
