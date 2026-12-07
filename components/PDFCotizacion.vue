<template>
  <div style="height: 800px">
    <pdfFrame
      type="pdf"
      width="595"
      height="841"
      :config="{
        fontRegister: {
          ariblk: '/fonts/ariblk.ttf',
        },
      }"
    >
      <!-- Page Templates -->
      <i-page-template id="temp-1">
        <!-- [HEADER] -->
        <i-image src="/logo-rusdata.png" :width="200" :x="30" :y="70" />
        <i-text
          :x="30"
          :y="125"
          text="Rusdata"
          :width="200"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="30"
          :y="133"
          text=""
          :width="200"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'center' }"
        />
        <i-image src="/img/iconos/email.png" :width="6" :x="60" :y="141" />
        <i-text
          :x="70"
          :y="141"
          text=""
          :width="80"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'left' }"
        />
        <i-image src="/img/iconos/web.png" :width="6" :x="148" :y="141" />
        <i-text
          :x="158"
          :y="141"
          text=""
          :width="80"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'left' }"
        />
        <i-image src="/img/iconos/whatsapp.png" :width="6" :x="60" :y="149" />
        <i-text
          :x="70"
          :y="149"
          text=""
          :width="80"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'left' }"
        />
        <i-image src="/img/iconos/facebook.png" :width="6" :x="110" :y="149" />
        <i-text
          :x="120"
          :y="149"
          text="Rusdata"
          :width="80"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'left' }"
        />
        <i-image src="/img/iconos/instagram.png" :width="6" :x="148" :y="149" />
        <i-text
          :x="158"
          :y="149"
          text=""
          :width="80"
          :style="{ fill: '#000', font: '6pt Arial', textAlign: 'left' }"
        />

        <i-rect
          :x="380"
          :y="70"
          :width="200"
          :height="72"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-rect
          :x="380"
          :y="94"
          :width="200"
          :height="24"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="380"
          :y="78"
          text=""
          :width="200"
          :style="{ fill: '#000', font: '14pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="380"
          :y="96"
          :text="documento !== null ? documento.tipoComprobantePolite.toUpperCase() : 'PROFORMA'"
          :width="200"
          :style="{ fill: '#000', font: '14pt ariblk', textAlign: 'center' }"
        />
        <i-text
          :x="380"
          :y="125"
          :text="documento !== null ? documento.serie + ' - ' + documento.numero : 'PF00 - 8456'"
          :width="200"
          :style="{ fill: '#000', font: '14pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="28"
          :y="170"
          text="Señor(es):"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="78"
          :y="170"
          :text="informacionCliente.nombre"
          :width="280"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="378"
          :y="170"
          text="Vendedor:"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="430"
          :y="170"
          text="Eduard Alejandro Vives Espinoza"
          :width="150"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="28"
          :y="186"
          text="Dirección:"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="78"
          :y="186"
          :text="informacionCliente.direccion"
          :width="280"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="378"
          :y="186"
          text="Atención:"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="430"
          :y="186"
          text="Eduard Alejandro Vives Espinoza"
          :width="150"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="28"
          :y="204"
          :text="`${informacionCliente.tipoDocumento.nombre}:`"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="78"
          :y="204"
          :text="informacionCliente.documento"
          :width="280"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="378"
          :y="204"
          text="Teléfono:"
          :width="50"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="430"
          :y="204"
          :text="informacionCliente.telefono"
          :width="150"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-rect
          :x="28"
          :y="230"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="28"
          :y="233"
          text="Fecha Emisión"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="28"
          :y="250"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="28"
          :y="256"
          :text="documentosCondiciones.fechaEmision"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="138"
          :y="230"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="138"
          :y="233"
          text="Moneda"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="138"
          :y="250"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="138"
          :y="256"
          :text="`${moneda === 'S' ? 'SOLES' : 'DOLARES'}`"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="248"
          :y="230"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="248"
          :y="233"
          text="Condición de Pago"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="248"
          :y="250"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="248"
          :y="256"
          :text="documentosCondiciones.formaPago"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="358"
          :y="230"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="358"
          :y="233"
          text="Plazo de la Entrega"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="358"
          :y="250"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="358"
          :y="256"
          :text="documentosCondiciones.plazoEntrega"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="468"
          :y="230"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="468"
          :y="233"
          text="Garantia"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="468"
          :y="250"
          :width="110"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="468"
          :y="256"
          :text="documentosCondiciones.garantia"
          :width="110"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <!-- [Body] -->
        <i-rect
          :x="28"
          :y="280"
          :width="80"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="28"
          :y="284"
          text="Código"
          :width="80"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="108"
          :y="280"
          :width="250"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#ccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="108"
          :y="284"
          text="Descripción Producto"
          :width="250"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="358"
          :y="280"
          :width="40"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="358"
          :y="284"
          text="Cant."
          :width="40"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="398"
          :y="280"
          :width="90"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="398"
          :y="284"
          text="Precio Unitario"
          :width="90"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="488"
          :y="280"
          :width="90"
          :height="20"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="488"
          :y="284"
          text="Importe Total"
          :width="90"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-rect
          :x="28"
          :y="300"
          :width="550"
          :height="220"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <!-- [FOOTER] -->
        <i-rect
          :x="28"
          :y="525"
          :width="275"
          :height="50"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="35"
          :y="535"
          :text="`SON: ${$numeroATexto(total)} ${moneda === 'S' ? 'SOLES' : 'DOLARES AMERICANOS'}`"
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="303"
          :y="525"
          :width="275"
          :height="50"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="306"
          :y="530"
          text="Venta Gravada"
          :width="90"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="396"
          :y="530"
          :text="`:${moneda === 'S' ? 'S/.' : 'US$.'}`"
          :width="78"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="474"
          :y="530"
          :text="subTotal"
          :width="100"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'right' }"
        />
        <i-text
          :x="306"
          :y="546"
          text="Total I.G.V."
          :width="90"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="396"
          :y="546"
          :text="`:${moneda === 'S' ? 'S/.' : 'US$.'}`"
          :width="78"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="474"
          :y="546"
          :text="igv"
          :width="100"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'right' }"
        />
        <i-text
          :x="306"
          :y="562"
          text="Total Precio de Venta"
          :width="90"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="396"
          :y="562"
          :text="`:${moneda === 'S' ? 'S/.' : 'US$.'}`"
          :width="78"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="474"
          :y="562"
          :text="total"
          :width="100"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'right' }"
        />
        <i-rect
          :x="28"
          :y="580"
          :width="550"
          :height="30"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="40"
          :y="588"
          text="LA CANCELACIÓN DEL PRESENTE COMPROBANTE DE PAGO DEBERÁ EFECTUARSE
MEDIANTE TRANSFERENCIA O DEPOSITO A LAS CUENTAS DE BANCO"
          :width="500"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'center' }"
        />
        <i-rect
          :x="28"
          :y="610"
          :width="275"
          :height="100"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="38"
          :y="618"
          text="CONDICIONES COMERCIALES:"
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="626"
          text="- Precio Unitario incluye IGV."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="634"
          text="- Sujeto a variación Precio y Stock varía de forma diaria."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="642"
          text="- La cotización realizada no separa el stock en inventario."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="650"
          text="- Se entrega la mercadería según cotización aprobada."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="658"
          text="- No se aceptan cambios o devoluciones."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="666"
          text="- Entrega de Nota de Crédito, si no tenemos el producto en stock"
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-text
          :x="38"
          :y="674"
          text="- La garantía cubre defectos de fabricación, no incluye el desgaste de partes por uso normal del equipo, daños ocasionados por la manipulación de terceros o uso fuera de las especificaciones del fabricante, accidentes, violentamiento, mal uso, etc."
          :width="260"
          :style="{ fill: '#000', font: '7pt Arial', textAlign: 'left' }"
        />
        <i-rect
          :x="303"
          :y="610"
          :width="275"
          :height="100"
          :rx="0"
          :ry="0"
          :style="{ strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-image src="/img/pdf/bcp.png" :width="40" :x="425" :y="613" />
        <i-rect
          :x="303"
          :y="630"
          :width="275"
          :height="15"
          :rx="0"
          :ry="0"
          :style="{ fill: '#cccccc', strokeStyle: '#cccccc', lineWidth: 1 }"
        />
        <i-text
          :x="305"
          :y="631"
          text="Moneda"
          :width="50"
          :height="10"
          :style="{ fill: '#000', font: '8pt ariblk', textAlign: 'center' }"
        />
        <i-text
          :x="362"
          :y="631"
          text="Número de Cuenta"
          :width="100"
          :height="10"
          :style="{ fill: '#000', font: '8pt ariblk', textAlign: 'center' }"
        />
        <i-text
          :x="462"
          :y="631"
          text="Código Interbancario"
          :width="100"
          :height="10"
          :style="{ fill: '#000', font: '8pt ariblk', textAlign: 'center' }"
        />
        <i-text
          :x="303"
          :y="650"
          text="soles"
          :width="50"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="360"
          :y="650"
          text="191-9922975-0-68"
          :width="100"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="460"
          :y="650"
          text="00219100992297506854"
          :width="105"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="303"
          :y="663"
          text="dolares"
          :width="50"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="360"
          :y="663"
          text="191-9907883-1-34"
          :width="100"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          :x="460"
          :y="663"
          text="00219100990788313456"
          :width="105"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />

        <i-text
          :x="303"
          :y="673"
          text="Aquí aceptamos todas las tarjetas"
          :width="275"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />

        <i-image src="/img/pdf/visa.png" :width="40" :x="365" :y="690" />
        <i-image src="/img/pdf/mastercard.png" :width="20" :x="405" :y="690" />
        <i-image
          src="/img/pdf/americanexpress.png"
          :width="40"
          :x="430"
          :y="676"
        />
        <i-image src="/img/pdf/dinersclub.png" :width="40" :x="475" :y="690" />

        <i-image src="/img/pdf/marcas-pdf.png" :width="550" :x="28" :y="720" />
        <i-text
          :x="28"
          :y="790"
          text="SOFTWARE, HARDWARE Y NETWORKING"
          :width="550"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
        <i-text
          :x="28"
          :y="800"
          text="''GRACIAS POR SU PREFERENCIA''"
          :width="550"
          :height="10"
          :style="{ fill: '#000', font: '9pt ariblk', textAlign: 'center' }"
        />
      </i-page-template>

      <!-- [PAGES] -->
      <i-page
        v-for="(page, index) in productosPaginated"
        :key="index"
        p-template="temp-1"
      >
        <i-text
          v-for="(producto, index) in page"
          :key="index"
          :x="28"
          :y="index == 1 ? 350 : 350 + 36 * (index - 1)"
          :text="producto.sku"
          :width="70"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          v-for="(producto, index) in page"
          :key="index"
          :x="108"
          :y="index == 1 ? 350 : 350 + 36 * (index - 1)"
          :text="producto.nombre"
          :width="250"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'left' }"
        />
        <i-text
          v-for="(producto, index) in page"
          :key="index"
          :x="358"
          :y="index == 1 ? 350 : 350 + 36 * (index - 1)"
          :text="producto.cantidad"
          :width="40"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          v-for="(producto, index) in page"
          :key="index"
          :x="398"
          :y="index == 1 ? 350 : 350 + 36 * (index - 1)"
          :text="producto.precio_unitario"
          :width="90"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
        <i-text
          v-for="(producto, index) in page"
          :key="index"
          :x="488"
          :y="index == 1 ? 350 : 350 + 36 * (index - 1)"
          :text="producto.cantidad * producto.precio_unitario"
          :width="90"
          :height="10"
          :style="{ fill: '#000', font: '9pt Arial', textAlign: 'center' }"
        />
      </i-page>
    </pdfFrame>
  </div>
</template>


<script lang="ts" setup>
const paginteArray = (arr: any, size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
    arr.slice(i * size, i * size + size)
  );
};

const props = defineProps({
  productos: {
    default: null,
    type: Array<any>
  },
  moneda: String,
  subTotal: Number,
  igv: Number,
  total: Number,
  informacionCliente: Object,
  documentosCondiciones: Object,
  documento: Object
})

const {
  productos,
  moneda,
  subTotal,
  igv,
  total,
  documento
} = toRefs(props)


const totalPages = productos.value.length <= 6 ? 1 : Math.round(productos.value.length / 6);
const productosPaginated = paginteArray(productos.value, 6);
</script>
