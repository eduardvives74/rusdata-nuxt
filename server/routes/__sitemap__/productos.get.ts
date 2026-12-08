export default defineEventHandler(async () => {
  const { productos } = await $fetch<{ productos: { slug: string }[] }>('/api/productos');
  return productos.map(({ slug }) => ({ loc: `/producto/${slug}` }));
});
