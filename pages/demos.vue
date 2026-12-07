<template>
  <div>demos</div>
</template>
<script lang="ts" setup>
const config = useRuntimeConfig();

const generatePDF = async () => {
  try {
    const response = await fetch(`${config.public.apiBase}/cotizaciones/pdf/guia-remision`, {
      method: 'GET',
      headers: {
        'Accept': 'application/pdf'
      }
    })
    
    if (response.ok) {
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'shipping-guide.pdf'
      link.click()
      window.URL.revokeObjectURL(url)
    }
  } catch (error) {
    console.error('Error generating PDF:', error)
  }
}

generatePDF()
</script>