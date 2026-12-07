<template>
  <div class="header-top">
    <div class="container d-flex justify-between">
      <div>
        <ul class="top-header-menu">
          <li>
            <NuxtLink to="/nosotros">
              La Empresa
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/pedidos-y-despacho">
              Distribución
            </NuxtLink>
          </li>
          <li class="ventas-corporativas">
            <NuxtLink to="/ventas-corporativas">
              <i class="fas fa-briefcase"></i>
              <span>Ventas Corporativas</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.header-top {
  width: 100%;
  display: flex;
  align-items: center;
  background-color: $primary;
  @media screen and (max-width: 767px) {
    display: none;
  }
}

.top-header-menu {
  display: flex;
  align-items: center;
  list-style: none;
  height: 100%;
  li {
    height: 100%;
    a {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      height: 100%;
      border-left: 2px solid white;
      padding: 10px 20px;
      background-color: $primary;
      color: white;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.4s;
      &:hover {
        filter: brightness(80%);
      -webkit-filter: brightness(80%);
      }
    }

    &.ventas-corporativas {
      a {
        border-left: 0;
        background-color: green;
      }
    }
  }
}
</style>