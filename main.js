// @ts-check

import './force-english.js'; // has to come before sveltia
import CMS from '@sveltia/cms';

// the repo where the resources live, not where the cms lives! these are different!
const REPO = 'prisonercorrespondenceproject/resource-library';
// REPO above has a github actions workflow to generate a branch with nicely arranged pdfs in
// folders, at this branch name. make sure they line up!
const CATEGORIZED_BRANCH = 'categorized-pdfs';

CMS.registerStringTransformation('pdfThumbnail', (file) =>
  typeof file === 'string' ? file.replace(/^\/pdfs\//, '').replace(/\.pdf$/i, '.320.webp') : '',
);

CMS.registerCustomPage({
  id: 'download-library',
  label: 'Download library',
  icon: 'download',
  url: `https://github.com/${REPO}/archive/refs/heads/${CATEGORIZED_BRANCH}.zip`,
  newTab: true,
});
CMS.registerCustomPage({
  id: 'browse-library',
  label: 'Browse library',
  icon: 'folder_open',
  url: `https://github.com/${REPO}/tree/${CATEGORIZED_BRANCH}`,
  newTab: true,
});

CMS.init({
  config: {
    load_config_file: false,

    backend: {
      name: 'github',
      repo: REPO,
      branch: 'main',
      auth_methods: ['token'],
      prompt_commit_messages: 'suffix',
    },

    app_title: 'PCP Resource List',

    // required by sveltia but unused, fields + asset collections set their own folders
    media_folder: 'other',

    editor: { preview: false, second_pane: false, assistant: false },
    output: { omit_empty_optional_fields: true },
    asset_library: { readonly: true },
    media_libraries: { stock_assets: false, image_creation: false },

    // folders listed in the asset library. `thumbnails` has to be here for collections to use it.
    asset_collections: [
      { name: 'pdfs', label: 'PDFs', icon: 'picture_as_pdf', media_folder: '/pdfs' },
      { name: 'thumbnails', label: 'Thumbnails', icon: 'image', media_folder: '/.thumbnails' },
    ],

    collections: [
      {
        name: 'resources',
        label: 'Resources',
        label_singular: 'Resource',
        icon: 'description',
        file: 'resources.json',
        identifier_field: 'title',
        sortable_fields: ['title', 'authors', 'language', 'year'],
        table_columns: [
          'title',
          'language',
          'authors',
          'year',
          'tags',
        ],
        view_groups: {
          groups: [
            { name: 'category', label: 'Category', field: 'category' },
            { name: 'language', label: 'Language', field: 'language' },
            { name: 'year', label: 'Year', field: 'year' },
          ],
          default: 'category',
        },
        thumbnail: '/.thumbnails/{{fields.pdfs.0.file | pdfThumbnail}}',
        fields: [
          // stable id for translation_of
          { name: 'id', label: 'ID', widget: 'hidden', default: '{{uuid}}' },
          { name: 'title', label: 'Title', widget: 'string' },
          { name: 'description', label: 'Description', widget: 'text' },
          {
            name: 'category',
            label: 'Category',
            widget: 'relation',
            collection: 'categories',
            value_field: 'id',
            search_fields: ['name'],
            display_fields: ['name'],
          },
          {
            name: 'pdfs',
            label: 'PDF files',
            label_singular: 'PDF file',
            widget: 'list',
            min: 1,
            summary: '{{variant}}: {{file}}',
            fields: [
              {
                name: 'variant',
                label: 'Variant',
                widget: 'select',
                default: 'screen',
                options: [
                  { label: 'Screen reading', value: 'screen' },
                  { label: 'Booklet (print)', value: 'booklet' },
                  { label: 'Other', value: 'other' },
                ],
              },
              {
                name: 'file',
                label: 'File',
                widget: 'file',
                accept: '.pdf',
                choose_url: false,
                media_folder: '/pdfs',
                // only the pdfs folder
                media_libraries: { default: { config: { folders: ['field'] } } },
              },
            ],
          },
          {
            name: 'language',
            label: 'Language',
            widget: 'select',
            default: 'en',
            options: [
              { label: 'English', value: 'en' },
              { label: 'Français', value: 'fr' },
              { label: 'Español', value: 'es' },
            ],
          },
          {
            name: 'authors',
            label: 'Authors',
            label_singular: 'Author',
            required: false,
            widget: 'list',
          },
          {
            name: 'year',
            label: 'Year',
            widget: 'number',
            required: false,
            // store as a string bc sveltia forces ints to display with a comma, eg. "2,027"
            value_type: 'int/string',
            min: 1900,
          },
          {
            name: 'longResource',
            label: 'Over 15 pages?',
            widget: 'boolean',
            required: false,
          },
          {
            name: 'translation_of',
            label: 'Translation of…',
            widget: 'relation',
            collection: 'resources',
            required: false,
            value_field: 'id',
            search_fields: ['title'],
            display_fields: ['{{title}}'],
            // translations link to english version so they're always in the same direction
            filters: [
              { field: 'language', values: ['en'] },
              { field: 'language', values: ['{{fields.language}}'], exclude: true },
            ],
          },
          {
            name: 'series',
            label: 'Series',
            widget: 'relation',
            collection: 'series',
            required: false,
            value_field: 'id',
            search_fields: ['title'],
            display_fields: ['title'],
          },
          {
            name: 'tags',
            label: 'Tags',
            widget: 'relation',
            collection: 'tags',
            multiple: true,
            required: false,
            value_field: 'name',
            search_fields: ['name'],
            display_fields: ['name'],
          },
        ],
      },
      {
        name: 'categories',
        label: 'Categories',
        label_singular: 'Category',
        icon: 'category',
        file: 'categories.json',
        identifier_field: 'name',
        fields: [
          {
            name: 'id',
            label: 'ID',
            widget: 'number',
            auto_increment: true,
            // relation fields always save strings, so the ids they refer to have to be strings too
            value_type: 'int/string',
          },
          { name: 'name', label: 'Name', widget: 'string' },
        ],
      },
      {
        name: 'series',
        label: 'Series',
        label_singular: 'Series',
        icon: 'library_books',
        file: 'series.json',
        identifier_field: 'title',
        fields: [
          // stable id for relations
          { name: 'id', label: 'ID', widget: 'hidden', default: '{{uuid}}' },
          { name: 'title', label: 'Title', widget: 'string' },
          // the print catalogue lists a series as one entry with this description
          { name: 'description', label: 'Description', widget: 'text' },
        ],
      },
      {
        name: 'tags',
        label: 'Tags',
        label_singular: 'Tag',
        icon: 'sell',
        file: 'tags.json',
        identifier_field: 'name',
        fields: [{ name: 'name', label: 'Name', widget: 'string' }],
      },
    ],
  },
});

// HACK: clicking the pdf upload area opens the asset library, but people expect to pick a file from
// their computer. sveltia has no option for this, so intercept the click and open the hidden file
// input it keeps right after the drop target. this relies on sveltia's internal markup, so check it
// after updating sveltia. remove this, and the matching css hack in index.html, once sveltia can open
// the file picker directly.
document.addEventListener(
  'click',
  (event) => {
    if (!(event.target instanceof Element)) return;
    const uploadArea = event.target.closest(
      '[data-field-type="file"][data-key-path^="pdfs."] .drop-target .empty',
    );
    const fileInput = uploadArea?.closest('.drop-target')?.nextElementSibling;
    if (!(fileInput instanceof HTMLInputElement)) return;
    event.stopPropagation();
    fileInput.click();
  },
  { capture: true },
);
