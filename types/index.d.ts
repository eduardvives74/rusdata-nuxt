declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $toDDMMYYYY: (date: string) => string
  }
} 