# CKEditor 5 Integration

The rich text editor lives in `assets/editor/` and is exposed to the existing forms through `assets/vue/components/base/CkEditorField.vue`.

## Architecture

- `assets/editor/CkEditor.vue` is the reusable Vue 3 editor component.
- `assets/editor/uploadAdapter.ts` provides CKEditor upload support against a Symfony endpoint.
- `assets/editor/assetBrowserPlugin.js` adds a toolbar button that opens the native asset browser.
- `assets/editor/EditorAssetPicker.vue` shows existing uploaded files and inserts them as images or links.
- `assets/editor/plugins.ts` and `assets/editor/toolbar.ts` keep the editor configuration isolated and reusable.
- `src/Service/EditorUploadService.php` stores uploads in the public filesystem and returns a browser URL.
- `src/Controller/EditorUploadController.php` accepts authenticated uploads and lists existing assets.

## Reused from the legacy plugin

- upload path conventions
- image validation rules
- public-file URL generation strategy
- file storage separation for editor content
- asset browsing behavior, expressed as a native Vue modal instead of a popup window

## New behavior

- Vue component with `v-model`
- configurable toolbar and CKEditor options
- upload adapter with progress support
- cleanup on unmount
- read-only mode support
- existing file browser for reusing uploaded content

## Build and test

```bash
yarn encore dev
yarn test:vue
vendor/bin/phpunit
```

## Configuration

Uploads are not written by the frontend. `EditorUploadService` sends the file to the phpList REST API through `UploadsClient`, and the API decides where it is stored (its own storage configuration). The frontend does not use `uploads.images_dir` and has no local `ckeditor5/` directory.

Stored files are served from the API as `/uploadimages/<name>`; the editor inserts the URL returned by the API (falling back to `/uploadimages/<name>` built from the file name). The asset browser lists the same `uploadimages` directory through the API.

## Parity with the legacy CKEditor5Plugin

The installed `ckeditor5` npm package (48.x) provides every plugin used by phplist3's `CKEditor5Plugin`, so the plugin's bundled build is not reused. The editor mirrors its configuration:

- same plugin set, including `HtmlComment` (keeps HTML comments such as Outlook conditionals) and `ImageTextAlternative`
- General HTML Support allowing all elements, attributes, classes and styles, with `script`, `iframe` and `on*` attributes disallowed
- table content toolbar (rows, columns, merge, table and cell properties)
- headings 1-6, free-form font family and size values, a non-grouping toolbar

Only the file manager differs: the legacy plugin opens elFinder in a popup, while this project uses the native asset browser and upload adapter.

## Limitations

- This integration only covers image uploads from CKEditor.
- elFinder is not embedded in the frontend UI; the frontend now provides a native asset browser instead.
- Existing legacy HTML content is preserved as-is, but custom HTML support still depends on CKEditor 5 output rules.
