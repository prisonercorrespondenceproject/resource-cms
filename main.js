// @ts-check

import CMS from '@sveltia/cms';

const categories = ['Essay', 'Handbook', 'Interview', 'Pamphlet', 'Report'];

CMS.init({
  config: {
    load_config_file: false,

    backend: {
      name: 'github',
      repo: 'OWNER/REPO', // TODO
      branch: 'main',
      auth_methods: ['token'],
    },

    app_title: 'Catalogue CMS',

    // required globally; documents keep their pdfs in their own folder instead (see below)
    media_folder: 'static/uploads',
    public_folder: '/uploads',

    editor: { preview: false, second_pane: false },
    output: { omit_empty_optional_fields: true },
    slug: { encoding: 'ascii', clean_accents: true },

    collections: [
      {
        name: 'resources',
        label: 'Resources',
        label_singular: 'Resource',
        icon: 'description',
        folder: 'content/resources',
        path: '{{slug}}/index',
        extension: 'json',
        // make each document's pdfs live next to its index.yml
        media_folder: '',
        public_folder: '',
        identifier_field: 'title',
        summary: '{{title}} ({{language}}, {{year}})',
        sortable_fields: ['title', 'authors', 'language', 'year', 'category'],
        table_columns: ['title', 'authors', 'language', 'year', 'category', 'tags'],
        view_groups: [
          { label: 'Category', field: 'category' },
          { label: 'Language', field: 'language' },
          { label: 'Year', field: 'year' },
        ],
        // use first page of first pdf in the list as thumb
        thumbnail: 'pdfs.*.file',
        fields: [
          { name: 'title', label: 'Title', widget: 'string' },
          { name: 'description', label: 'Description', widget: 'text' },
          {
            name: 'language',
            label: 'Language',
            widget: 'select',
            options: [
              { label: 'English', value: 'en' },
              { label: 'Français', value: 'fr' },
              { label: 'Español', value: 'es' },
            ],
          },
          { name: 'authors', label: 'Authors', label_singular: 'Author', widget: 'list' },
          {
            name: 'year',
            label: 'Year',
            widget: 'number',
            // store as a string bc sveltia forces ints to display with a comma, eg. "2,027"
            value_type: 'int/string',
            min: 1900,
            max: 2100,
          },
          { name: 'category', label: 'Category', widget: 'select', options: categories },
          {
            name: 'translation_of',
            label: 'Translation of…',
            widget: 'relation',
            collection: 'resources',
            required: false,
            search_fields: ['title'],
            display_fields: ['{{title}} ({{language}}, {{year}})'],
            // translations link to english version so they're always in the same direction
            filters: [
              { field: 'language', values: ['en'] },
              { field: 'language', values: ['{{fields.language}}'], exclude: true },
            ],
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
                // only this document's own folder
                media_libraries: { default: { config: { folders: ['entry'] } } },
              },
            ],
          },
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
