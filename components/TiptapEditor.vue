<template>
  <div>
    <div v-if="editor" class="tiptap-editor">
      <div class="toolbar">
        <div class="dropdown" @click="changeShowFormatos()">
          <span>Formatos <i class="fad fa-sort"></i></span>

          <div
            v-if="showFormatos"
            class="options"
            :transition="{
              name: 'fade',
              mode: 'out-in',
            }"
          >
            <span
              @click="editor.chain().focus().setParagraph().run()"
              :class="{ 'is-active': editor.isActive('paragraph') }"
              >Parrafo</span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 1 }),
              }"
              ><h1>Titulo 1</h1></span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 2 }),
              }"
              ><h2>Titulo 2</h2></span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 3 }),
              }"
              ><h3>Titulo 3</h3></span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 4 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 4 }),
              }"
              ><h4>Titulo 4</h4></span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 5 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 5 }),
              }"
              ><h5>Titulo 5</h5></span
            >
            <span
              @click="editor.chain().focus().toggleHeading({ level: 6 }).run()"
              :class="{
                'is-active': editor.isActive('heading', { level: 6 }),
              }"
              ><h6>Titulo 6</h6></span
            >
          </div>
        </div>
        <div class="dropdown" @click="changeShowFontFamily()">
          <span>Fuentes <i class="fad fa-sort"></i></span>
          <div v-if="showFontFamily" class="options">
            <button
              v-for="(font, index) in systemFonts"
              :key="index"
              @click="editor.chain().focus().setFontFamily(font).run()"
              :class="{
                'is-active': editor.isActive('textStyle', {
                  fontFamily: font,
                }),
              }"
              :style="{
                'font-family': font,
              }"
            >
              {{ font }}
            </button>
          </div>
        </div>
        <button @click="editor.chain().focus().unsetFontFamily().run()" type="button"
          title="Quitar Tipo de Fuente">
          <i class="fad fa-remove-format"></i>
        </button>
        <input
          type="color"
          @input="editor.chain().focus().setColor($event.target.value).run()"
          :value="editor.getAttributes('textStyle').color"
        />
        <button
          @click="editor.chain().focus().unsetColor().run()"
          type="button"
          title="Quitar Color"
        >
          <i class="fad fa-tint-slash"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleBold().run()"
          :disabled="!editor.can().chain().focus().toggleBold().run()"
          :class="{ 'is-active': editor.isActive('bold') }"
          type="button"
          title="Negrita"
        >
          <i class="fad fa-bold"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleItalic().run()"
          :disabled="!editor.can().chain().focus().toggleItalic().run()"
          :class="{ 'is-active': editor.isActive('italic') }"
          type="button"
          title="Italica"
        >
          <i class="fad fa-italic"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleUnderline().run()"
          :class="{ 'is-active': editor.isActive('underline') }"
          title="Subrayado"
        >
          <i class="fad fa-underline"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleStrike().run()"
          :disabled="!editor.can().chain().focus().toggleStrike().run()"
          :class="{ 'is-active': editor.isActive('strike') }"
          type="button"
          title="Tachado"
        >
          <i class="fad fa-strikethrough"></i>
        </button>
        <button
          @click="setLink"
          :class="{ 'is-active': editor.isActive('link') }"
          type="button"
          title="Agregar Link"
        >
          <i class="fad fa-link"></i>
        </button>
        <button
          @click="editor.chain().focus().unsetLink().run()"
          :disabled="!editor.isActive('link')"
          type="button"
          title="Quitar Link"
        >
          <i class="fad fa-unlink"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleBulletList().run()"
          :class="{ 'is-active': editor.isActive('bulletList') }"
          type="button"
          title="Lista"
        >
          <i class="fad fa-list-ul"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleOrderedList().run()"
          :class="{ 'is-active': editor.isActive('orderedList') }"
          type="button"
          title="Lista Númerica"
        >
          <i class="fad fa-list-ol"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleBlockquote().run()"
          :class="{ 'is-active': editor.isActive('blockquote') }"
          type="button"
          title="Cita"
        >
          <i class="fad fa-quote-left"></i>
        </button>
        <button
          @click="editor.chain().focus().setTextAlign('left').run()"
          :class="{ 'is-active': editor.isActive({ textAlign: 'left' }) }"
          type="button"
        >
          <i class="fad fa-align-left"></i>
        </button>
        <button
          @click="editor.chain().focus().setTextAlign('center').run()"
          :class="{ 'is-active': editor.isActive({ textAlign: 'center' }) }"
          type="button"
        >
          <i class="fad fa-align-center"></i>
        </button>
        <button
          @click="editor.chain().focus().setTextAlign('right').run()"
          :class="{ 'is-active': editor.isActive({ textAlign: 'right' }) }"
          type="button"
        >
          <i class="fad fa-align-right"></i>
        </button>
        <button
          @click="editor.chain().focus().setTextAlign('justify').run()"
          :class="{ 'is-active': editor.isActive({ textAlign: 'justify' }) }"
          type="button"
        >
          <i class="fad fa-align-justify"></i>
        </button>
        <button
          class="dropdown"
          type="button"
          @click="toggleShowTableOptions()"
        >
          <i class="fad fa-table"></i>

          <div
            v-if="showTableOptions"
            class="options"
            :transition="{
              name: 'fade',
              mode: 'out-in',
            }"
          >
            <button
              @click="
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                  .run()
              "
              type="button"
            >
              Insertar Tabla
            </button>
            <button
              @click="editor.chain().focus().addColumnBefore().run()"
              type="button"
            >
              Agregar Columna Antes
            </button>
            <button
              @click="editor.chain().focus().addColumnAfter().run()"
              type="button"
            >
              Agregar Columna Despues
            </button>
            <button
              @click="editor.chain().focus().deleteColumn().run()"
              type="button"
            >
              Eliminar Columna
            </button>
            <button
              @click="editor.chain().focus().addRowBefore().run()"
              type="button"
            >
              Agregar Fila Antes
            </button>
            <button
              @click="editor.chain().focus().addRowAfter().run()"
              type="button"
            >
              Agregar Fila Despues
            </button>
            <button
              @click="editor.chain().focus().deleteRow().run()"
              type="button"
            >
              Eliminar Fila
            </button>

            <button
              @click="editor.chain().focus().mergeCells().run()"
              type="button"
            >
              Combinar Celdas
            </button>
            <button
              @click="editor.chain().focus().splitCell().run()"
              type="button"
            >
              Separar Celdas
            </button>
            <button
              @click="editor.chain().focus().toggleHeaderColumn().run()"
              type="button"
            >
              Convertir Columna en Cabecera
            </button>
            <button
              @click="editor.chain().focus().toggleHeaderRow().run()"
              type="button"
            >
              Convertir Fila en Cabecera
            </button>
            <button
              @click="editor.chain().focus().toggleHeaderCell().run()"
              type="button"
            >
              Convertir Celda en Cabecera
            </button>
            <button
              @click="editor.chain().focus().deleteTable().run()"
              type="button"
            >
              Eliminar Tabla
            </button>
          </div>
        </button>
        <div class="separador"></div>
        <button
          @click="editor.chain().focus().toggleCode().run()"
          :disabled="!editor.can().chain().focus().toggleCode().run()"
          :class="{ 'is-active': editor.isActive('code') }"
          type="button"
          title="Linea de Código"
        >
          <i class="fad fa-terminal"></i>
        </button>
        <button
          @click="editor.chain().focus().toggleCodeBlock().run()"
          :class="{ 'is-active': editor.isActive('codeBlock') }"
          type="button"
          title="Bloque de Código"
        >
          <i class="fad fa-code"></i>
        </button>
        <div class="separador"></div>
        <button
          @click="editor.chain().focus().setHorizontalRule().run()"
          type="button"
          title="Linea Horizontal"
        >
          <i class="fad fa-horizontal-rule"></i>
        </button>
        <button
          @click="editor.chain().focus().setHardBreak().run()"
          type="button"
          title="Salto de Linea"
        >
          <i class="fad fa-page-break"></i>
        </button>
        <button
          @click="editor.chain().focus().undo().run()"
          :disabled="!editor.can().chain().focus().undo().run()"
          type="button"
          title="Deshacer"
        >
          <i class="fad fa-undo"></i>
        </button>
        <button
          @click="editor.chain().focus().redo().run()"
          :disabled="!editor.can().chain().focus().redo().run()"
          type="button"
          title="Rehacer"
        >
          <i class="fad fa-redo"></i>
        </button>
        <button
          @click="editor.chain().focus().unsetAllMarks().run()"
          type="button"
          title="Limpiar Formatos"
        >
          <i class="fad fa-eraser"></i>
        </button>
        <button
          @click="editor.chain().focus().clearNodes().run()"
          type="button"
          title="Limpiar Bloque"
        >
          <i class="fad fa-backspace"></i>
        </button>
      </div>
      <TiptapEditorContent :editor="editor" />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});
const emits = defineEmits(["update:modelValue"]);

watchEffect(
  () => props.modelValue,
  (newValue, oldValue) => {
    const isSame = newValue === oldValue;
    if (isSame) {
      return;
    }
    console.log(newValue);
    editor.value?.commands.setContent(newValue, false);
  }
);

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    TiptapStarterKit,
    TiptapTable,
    TiptapTableCell,
    TiptapTableHeader,
    TiptapTableRow,
    TiptapTextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    TiptapLink.configure({
      openOnClick: false,
      defaultProtocol: "https",
    }),
    TiptapTextStyle,
    TiptapColor,
    TiptappFontFamily,
  ],
  onUpdate: ({ editor }) => {
    let content = editor.getHTML();
    emits("update:modelValue", content);
  },
});

const showFormatos = ref(false);
const changeShowFormatos = () => {
  showFormatos.value = !showFormatos.value;
};

const showTableOptions = ref(false);
const toggleShowTableOptions = () => {
  showTableOptions.value = !showTableOptions.value;
};

const showFontFamily = ref(false);
const changeShowFontFamily = () => {
  showFontFamily.value = !showFontFamily.value;
};

onBeforeUnmount(() => {
  unref(editor).destroy();
});

const systemFonts = [
  "Arial",
  "Arial Black",
  "Bahnschrift",
  "Calibri",
  "Cambria",
  "Cambria Math",
  "Candara",
  "Comic Sans MS",
  "Consolas",
  "Constantia",
  "Corbel",
  "Courier New",
  "Ebrima",
  "Franklin Gothic Medium",
  "Gabriola",
  "Gadugi",
  "Georgia",
  "HoloLens MDL2 Assets",
  "Impact",
  "Ink Free",
  "Javanese Text",
  "Leelawadee UI",
  "Lucida Console",
  "Lucida Sans Unicode",
  "Malgun Gothic",
  "Marlett",
  "Microsoft Himalaya",
  "Microsoft JhengHei",
  "Microsoft New Tai Lue",
  "Microsoft PhagsPa",
  "Microsoft Sans Serif",
  "Microsoft Tai Le",
  "Microsoft YaHei",
  "Microsoft Yi Baiti",
  "MingLiU-ExtB",
  "Mongolian Baiti",
  "MS Gothic",
  "MV Boli",
  "Myanmar Text",
  "Nirmala UI",
  "Palatino Linotype",
  "Segoe MDL2 Assets",
  "Segoe Print",
  "Segoe Script",
  "Segoe UI",
  "Segoe UI Historic",
  "Segoe UI Emoji",
  "Segoe UI Symbol",
  "SimSun",
  "Sitka",
  "Sylfaen",
  "Symbol",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
  "Webdings",
  "Wingdings",
  "Yu Gothic",
];

const setLink = () => {
  const previousUrl = editor.value.getAttributes("link").href;
  const url = window.prompt("URL", previousUrl);

  // cancelled
  if (url === null) {
    return;
  }

  // empty
  if (url === "") {
    editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }

  // update link
  editor.value
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({ href: url })
    .run();
};
</script>

<style lang="scss" scoped>
input {
  &[type="color"] {
    padding: 0;
  }
}

:deep(.tiptap-editor) {
  position: relative;
  border: 1px solid #ccc;
  .toolbar {
    position: sticky;
    top: 0;
    display: flex;
    flex-wrap: wrap;
    border-bottom: 1px solid #ccc;
    background: $white;
    z-index: 2;
    .separador {
      margin: 0 10px;
      width: 2px;
      height: 30px;
      background: #ccc;
    }
    button {
      border: 0;
      padding: 6px;
      background: $white;
      color: black;
      font-size: 16px;
      &:hover,
      &:focus {
        box-shadow: inset 0 -3.25em 0 0 #a0a0a0;
      }
    }
    input {
      &[type="color"] {
        padding: 0;
        width: 50px;
      }
    }
  }

  .dropdown {
    padding: 5px;
    position: relative;
    border: 1px solid #ccc;
    .options {
      width: max-content;
      max-height: 200px;
      overflow-y: scroll;
      position: absolute;
      top: 100%;
      left: 0;
      border: 1px solid #ccc;
      background: $white;
      z-index: 99;
      span,
      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        display: block;
        padding: 2px 5px;
        width: 100%;
        &.active {
          position: absolute;
          top: -30px;
        }
      }
      button {
        justify-content: flex-start;
        width: 100%;
      }
    }
  }
  .tiptap {
    padding: 1rem;
    &:focus {
      outline: 0;
    }
  }
}
</style>