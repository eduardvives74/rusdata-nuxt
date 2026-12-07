<template>
  <div>
    <div class="d-flex">
      <div class="row">
        <div class="col-12">
          <h2 class="text-center titulo">¿Por qué comprar en Rusdata?</h2>
        </div>
      </div>
    </div>
    <div class="d-flex gap-1 razones">
      <div class="razon">
        <NuxtImg src="/img/garantia-calidad.png" class="img-fluid" />
        <h3>GARANTIA</h3>
        <p>Todo el producto comercializado en Rusdata Cuenta con Garantía de Marca, Nuevos y Originales,
          respaldadas por las mejores marcas del mercado tecnológico</p>
      </div>
      <div class="razon">
        <NuxtImg src="/img/store.png" class="img-fluid" />
        <h3>RECOJO EN TIENDA</h3>
        <p>En Lima Metropolitana puedes retirar tus pedidos en nuestras tiendas.</p>
      </div>
      <div class="razon">
        <NuxtImg src="/img/gamer.png" class="img-fluid" />
        <h3>SOPORTE EN TU COMPRA</h3>
        <p>Te asignamos un ejecutivo de ventas</p>
      </div>
      <div class="razon">
        <NuxtImg src="/img/pay-per-click.png" class="img-fluid" />
        <h3>FACILIDAD DE PAGO</h3>
        <p>Ofrecemos facilidades de pago a nuestros clientes</p>
      </div>
      <div class="razon">
        <NuxtImg src="/img/peru.png" class="img-fluid" />
        <h3>ENVIOS</h3>
        <p>Envíos en Lima Metropolitana, Callao y a nivel nacional.</p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.titulo {
  margin-bottom: 4rem;
  font-size: 52px;
  @media screen and (max-width: 768px) {
      font-size: 40px;
    }
}

.razones {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.razon {
  width: calc((100%/5) - (4rem / 5));
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;

  @media screen and (max-width: 768px) {
    width: calc((100%/2) - (4rem / 5));
  }
  img {
    width: 120px;
    height: 120px;
    object-fit: contain;
  }

  h3 {
    font-size: 30px;
    @media screen and (max-width: 768px) {
      font-size: 24px;
    }
  }

  @media screen and (max-width: 768px) {
      font-size: 14px;
    }
}
</style>