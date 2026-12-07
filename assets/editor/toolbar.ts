export const DEFAULT_TOOLBAR = [
  'undo',
  'redo',
  '|',
  'heading',
  '|',
  'fontSize',
  'fontFamily',
  'fontColor',
  'fontBackgroundColor',
  '|',
  'bold',
  'italic',
  'underline',
  'strikethrough',
  'subscript',
  'superscript',
  'code',
  'removeFormat',
  '|',
  'link',
  'highlight',
  'alignment',
  '|',
  'bulletedList',
  'numberedList',
  'todoList',
  '|',
  'blockQuote',
  'insertTable',
  'insertTableLayout',
  'insertImage',
  'sourceEditing',
  'htmlEmbed',
  'mediaEmbed',
  'assetBrowser',
  '|',
  'horizontalLine',
  'outdent',
  'indent',
];

export const DEFAULT_IMAGE_TOOLBAR = [
  'imageStyle:inline',
  'imageStyle:wrapText',
  'imageStyle:breakText',
  '|',
  'toggleImageCaption',
  'imageTextAlternative',
];

export const DEFAULT_TABLE_CONTENT_TOOLBAR = [
  'tableColumn',
  'tableRow',
  'mergeTableCells',
  'tableProperties',
  'tableCellProperties',
];

export const DEFAULT_HEADING_OPTIONS = [
  { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
  ...[1, 2, 3, 4, 5, 6].map((level) => ({
    model: `heading${level}`,
    view: `h${level}`,
    title: `Heading ${level}`,
    class: `ck-heading_heading${level}`,
  })),
];

export const DEFAULT_FONT_SIZE = {
  options: [10, 12, 14, 'default', 18, 20, 22],
  supportAllValues: true,
};

export const DEFAULT_FONT_FAMILY = { supportAllValues: true };
