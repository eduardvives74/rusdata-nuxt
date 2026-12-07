<template>
  <div class="d-flex row">
    <div class="col-12">
      <h2 class="text-center mb-1">OPCIONES DE DESPACHO</h2>
    </div>
    <div class="col-12 icons-container">
      <div class="icon-box">
        <NuxtImg
          src="/img/iconos/hombre-de-entrega.png"
          class="img-fluid"
          provider="localProvider"
          format="webp"
          :placeholder="[50, 25, 75, 5]"
          fit="cover"
          loading="lazy"
        />
        <h4>Recoge tu pedido inmediato</h4>
      </div>
      <div class="icon-box">
        <NuxtImg
          src="/img/iconos/entrega-rapida.png"
          class="img-fluid"
          provider="localProvider"
          format="webp"
          :placeholder="[50, 25, 75, 5]"
          fit="cover"
          loading="lazy"
        />
        <h4>Envíos a toda Lima</h4>
      </div>
      <div class="icon-box">
        <NuxtImg
          src="/img/iconos/seguro-de-entrega.png"
          class="img-fluid"
          provider="localProvider"
          format="webp"
          :placeholder="[50, 25, 75, 5]"
          fit="cover"
          loading="lazy"
        />
        <h4>Envíos nacionales e internacionales</h4>
      </div>
      <div class="icon-box">
        <NuxtImg
          src="/img/iconos/reemplazo.png"
          class="img-fluid"
          provider="localProvider"
          format="webp"
          :placeholder="[50, 25, 75, 5]"
          fit="cover"
          loading="lazy"
        />
        <h4>Producto con garantía por fallas de fabrica</h4>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>

.icons-container {
  padding: 20px;
  background-color: #e6e6e6;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  @media screen and (max-width: 575px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.icon-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.5rem;
  padding: 10px;
  img {
    width: 50px;
    height: 50px;
    object-fit: contain;
  }
  h4 {
    font-family: $textos;
    font-size: 16px;
    margin: 0;
  }
}
</style>
