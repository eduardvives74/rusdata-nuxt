export default defineNuxtPlugin({
  name: "filtros",
  setup() {
    const tasaCambio = useState('TasaCambio', () => 3.926);
    return {
      provide: {
        toDDMMYYYY: (date: string) => {
          const creadoEn = new Date(date);
          const dia =
            creadoEn.getDate() < 10
              ? `0${creadoEn.getDate()}`
              : creadoEn.getDate();
          const mes =
            creadoEn.getMonth() < 10
              ? `0${creadoEn.getMonth()}`
              : creadoEn.getMonth();
          return `${dia}-${mes}-${creadoEn.getFullYear()}`;
        },
        USD: (precio: number) =>
          `USD ${precio !== null ? precio.toLocaleString() : 0}`,
        PEN: (precio: number) => {
          const tasaCambio = useState('TasaCambio', () => 3.926);
          const precioConvertido = precio !== null ? (precio * tasaCambio.value) : 0;
          return `S/ ${precioConvertido.toFixed(2).toLocaleString()}`;
        },
        hello: (msg: string) => `Hello ${msg}`,
        toLocalISOString: (date: any) => {
          const localDate = new Date(date - date.getTimezoneOffset() * 60000);
          localDate.setSeconds(0);
          localDate.setMilliseconds(0);
          return localDate.toISOString().slice(0, -1);
        },
        numeroATexto: (numero: number) => {
          const unidades = [
            "",
            "UNO",
            "DOS",
            "TRES",
            "CUATRO",
            "CINCO",
            "SEIS",
            "SIETE",
            "OCHO",
            "NUEVE",
          ];
          const especiales = [
            "",
            "ONCE",
            "DOCE",
            "TRECE",
            "CATORCE",
            "QUINCE",
            "DIECISEIS",
            "DIECISIETE",
            "DIECIOCHO",
            "DIECINUEVE",
          ];
          const decenas = [
            "",
            "DIEZ",
            "VEINTE",
            "TREINTA",
            "CUARENTA",
            "CINCUENTA",
            "SESENTA",
            "SETENTA",
            "OCHENTA",
            "NOVENTA",
          ];
          const centenas = [
            "",
            "CIENTO",
            "DOSCIENTOS",
            "TRESCIENTOS",
            "CUATROCIENTOS",
            "QUINIENTOS",
            "SEISCIENTOS",
            "SETECIENTOS",
            "OCHOCIENTOS",
            "NOVECIENTOS",
          ];

          function convertirGrupo(n: number) {
            let resultado = "";

            // Manejo de centenas
            if (n >= 100) {
              if (n === 100) return "CIEN";
              resultado += centenas[Math.floor(n / 100)] + " ";
              n = n % 100;
            }

            // Manejo de decenas y unidades
            if (n >= 10) {
              if (n <= 19) {
                return resultado + especiales[n - 10];
              } else {
                const unidad = n % 10;
                const decena = Math.floor(n / 10);
                if (unidad === 0) {
                  return resultado + decenas[decena];
                } else if (decena === 2) {
                  return resultado + "VEINTI" + unidades[unidad];
                } else {
                  return resultado + decenas[decena] + " Y " + unidades[unidad];
                }
              }
            } else {
              return resultado + unidades[n];
            }
          }

          // Separar parte entera y decimal
          const partes = numero.toString().split(".");
          let entero = parseInt(partes[0]);
          const decimal =
            partes.length > 1 ? partes[1].padEnd(2, "0").substring(0, 2) : "00";

          if (entero === 0) return "CERO CON " + decimal + "/100";

          let resultado = "";

          // Manejo de miles
          if (entero >= 1000) {
            if (Math.floor(entero / 1000) === 1) {
              resultado += "MIL ";
            } else {
              resultado += convertirGrupo(Math.floor(entero / 1000)) + " MIL ";
            }
            entero = entero % 1000;
          }

          // Resto del número
          if (entero > 0) {
            resultado += convertirGrupo(entero);
          }

          // Agregar decimales
          return resultado.trim() + " CON " + decimal + "/100";
        },
      },
    };
  },
});
