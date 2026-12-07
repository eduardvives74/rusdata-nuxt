import { defineStore, createPinia, setActivePinia } from "pinia";
const pinia = createPinia();

export default { store: setActivePinia(pinia) };
export const productosStore = defineStore("productos", {
  state: (): any => ({
    carritoProductos: [],
    listaDeseos: [],
    comparar: [],
  }),
  getters: {
    getCarritoProductos: (state) => {
      const data = useCookie("carrito-productos");
      state.carritoProductos = data.value !== undefined ? data.value : [];
      return state.carritoProductos;
    },
    getListaDeseos: (state) => {
      const data = useCookie("deseos-productos");
      state.listaDeseos = data.value !== undefined ? data.value : [];
      return state.listaDeseos;
    },
    getComparar: (state) => {
      const data = useCookie("comparar-productos");
      state.comparar = data.value !== undefined ? data.value : [];
      return state.comparar;
    },
  },
  actions: {
    setCarritoProductos(value: any, cantidad: number = 1) {
      const producto = this.carritoProductos.filter(
        (producto: any) => producto._id === value._id
      )[0];
      producto
        ? (producto.cantidad += cantidad)
        : this.carritoProductos.push({ ...value, cantidad });
      const cookie = useCookie("carrito-productos");
      cookie.value = JSON.stringify(this.carritoProductos);
    },
    quitarCarritoProducto(value: any) {
      const index = this.carritoProductos.indexOf(value);
      this.carritoProductos.splice(index, 1);
      const cookie = useCookie("carrito-productos");
      cookie.value = JSON.stringify(this.carritoProductos);
    },
    setListaDeseos(value: any, cantidad: number = 1) {
      const producto = this.listaDeseos.filter(
        (producto: any) => producto._id === value._id
      )[0];
      producto ? false : this.listaDeseos.push({ ...value, cantidad });
      const cookie = useCookie("deseos-productos");
      cookie.value = JSON.stringify(this.listaDeseos);
    },
    quitarListaDeseos(value: any) {
      const index = this.listaDeseos.indexOf(value);
      this.listaDeseos.splice(index, 1);
      const cookie = useCookie("deseos-productos");
      cookie.value = JSON.stringify(this.listaDeseos);
    },
    setCarritoComparar(value: any, cantidad: number = 1) {
      const producto = this.comparar.filter(
        (producto: any) => producto._id === value._id
      )[0];
      producto ? false : this.comparar.push({ ...value, cantidad });
      const cookie = useCookie("comparar-productos");
      cookie.value = JSON.stringify(this.comparar);
    },
    quitarComparar(value: any) {
      const index = this.comparar.indexOf(value);
      this.comparar.splice(index, 1);
      const cookie = useCookie("comparar-productos");
      cookie.value = JSON.stringify(this.comparar);
    },
  },
});
