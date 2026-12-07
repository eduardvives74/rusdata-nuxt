<template>
  <!-- ponytail: mismas medidas que TarjetaProducto para que no salte el layout
       al llegar los datos. Sin librería de skeletons: son 4 divs. -->
  <div class="producto-skeleton" aria-hidden="true">
    <div class="sk sk-imagen"></div>
    <div class="sk sk-linea"></div>
    <div class="sk sk-linea corta"></div>
    <div class="sk sk-precio"></div>
  </div>
</template>

<style lang="scss" scoped>
.producto-skeleton {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  background: white;

  @media screen and (max-width: 767px) {
    gap: 0.6rem;
    padding: 0.6rem;
  }
}

.sk {
  background: #eceff1;
  border-radius: 4px;
  position: relative;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    transform: translateX(-100%);
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.7),
      transparent
    );
    animation: brillo 1.4s infinite;
  }
}

.sk-imagen {
  width: 100%;
  aspect-ratio: 1 / 1;
}

.sk-linea {
  height: 14px;
  width: 100%;

  &.corta {
    width: 60%;
    align-self: center;
  }
}

.sk-precio {
  height: 20px;
  width: 40%;
  align-self: center;
}

@keyframes brillo {
  100% {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sk::after {
    animation: none;
  }
}
</style>
