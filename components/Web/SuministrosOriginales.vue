<template>
  <div>
    <div class="titulo mb-3">
      <h3>Asegúrese de que sean cartuchos originales</h3>
      <h2>¿POR QUÉ COMPRAR SUMINISTROS ORIGINALES?</h2>
      <p>
        Cuando utiliza suministros originales, obtendrá colores vibrantes, texto nítido, líneas finas y una salida
        consistente, página tras página. Usted espera excelencia de su impresora, y solo los suministros auténticos pueden
        garantizarla con cada impresión. Nunca comprometa la calidad.
      </p>
    </div>
    <div class="info-container d-flex">
      <div class="info col-12 col-md-6 col-lg-3">
        <NuxtImg src="/img/hp-original.jpg" class="img-fluid" />
        <h3>Asegúrese de que sean cartuchos originales HP</h3>
        <h2>¿POR QUÉ COMPRAR CARTUCHOS DE TÓNER ORIGINALES HP?</h2>
        <a href="https://www8.hp.com/us/en/cartridge/anti-counterfeit.html" target="_blank" rel="noopener noreferrer" class="btn">VER MÁS</a>
      </div>
      <div class="info col-12 col-md-6 col-lg-3">
        <NuxtImg src="/img/samsung.jpg" class="img-fluid" />
        <h3>Asegúrese de que sean cartuchos originales Samsung</h3>
        <h2>¿POR QUÉ COMPRAR CARTUCHOS DE TÓNER ORIGINALES SAMSUNG?</h2>
        <a href="https://www8.hp.com/pe/es/cartridge/samsung/toner.html" target="_blank" rel="noopener noreferrer" class="btn">VER MÁS</a>
      </div>
      <div class="info col-12 col-md-6 col-lg-3">
        <NuxtImg src="/img/tonner-original.jpg" class="img-fluid" />
        <h3>Asegúrese de que sean cartuchos originales Lexmark</h3>
        <h2>¿POR QUÉ COMPRAR CARTUCHOS DE TÓNER ORIGINALES LEXMARK?</h2>
        <a href="https://www.lexmark.com/es_xl/products/supplies-and-accessories/brand-protection/check-to-protect.html" target="_blank" rel="noopener noreferrer" class="btn">VER MÁS</a>
      </div>
      <div class="info col-12 col-md-6 col-lg-3">
        <NuxtImg src="/img/xerox-original.jpg" class="img-fluid" />
        <h3>Asegúrese de que sean cartuchos originales Xerox</h3>
        <h2>¿POR QUÉ COMPRAR CARTUCHOS DE TÓNER ORIGINALES XEROX?</h2>
        <a href="https://www.xerox.com/es-pe/printer-supplies/autentificacion-de-cartuchos-de-toner" target="_blank" rel="noopener noreferrer" class="btn">VER MÁS</a>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.titulo {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  h3 {
    margin-bottom: 1.5rem;
    padding: 0.5rem 2rem;
    line-height: 30px;
    font-size: 30px;
    background-color: #ff6a00;
    color: white;
    @media screen and (max-width: 768px) {
      font-size: 22px;
      text-align: center;
    }
  }

  h2 {
    margin-bottom: 1.5rem;
    font-size: 52px;
    @media screen and (max-width: 768px) {
      font-size: 26px;
      text-align: center;
    }
  }
  p {
    text-align: center;
    font-size: 18px;
  }
}
.info-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.info {
  padding: 1rem 2rem;
  border: 2px dashed #ff6a00;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  text-align: center;
  img {
    margin-bottom: 1.5rem;
    height: 200px;
    object-fit: contain;
  }
  h3 {
    margin-bottom: 1.5rem;
    padding: 0.5rem 2rem;
    background-color: #ff6a00;
    color: white;
    font-size: 16px;
  }
  h2 {
    margin-bottom: 1.5rem;
    font-size: 20px;
  }
}
</style>