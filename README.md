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

`.env.example` documenta las variables de una instalación independiente. Para configurar los canales de atención real, proporciona `RUSDATA_SALES_EMAIL` y `RUSDATA_SALES_WHATSAPP` con los datos autorizados de Rusdata. La vista local de Compose usa su propia configuración de demostración. La publicación del repositorio no inicia un despliegue.
