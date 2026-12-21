// @ts-check

import CMS from '@sveltia/cms';

const categories = [
  "Coming Out / Identity",
  "Drug Use",
  "Emotional Self-Care",
  "History",
  "Legal",
  "LGBTQ Prisoner Writing",
  "Living with HIV/Hep C",
  "Physical Wellbeing",
  "Prison Abolition",
  "Resource Lists",
  "Safer Sex",
  "Sex Work",
  "Smut",
  "Spirituality",
  "Tattooing",
  "Trans Health",
  "Women / Feminism",
  "Writing on HIV/AIDS",
];

CMS.init({
  config: {
    load_config_file: false,

    backend: {
      name: 'github',
      repo: 'prisonercorrespondenceproject/resource-library',
      branch: 'main',
      auth_methods: ['token'],
    },

    app_title: 'PCP Resource List',

    // required by sveltia but unused, individual collections set it
    media_folder: 'other',

    editor: { preview: false, second_pane: false, assistant: false },
    output: { omit_empty_optional_fields: true },
    media_libraries: { stock_assets: false, image_creation: false },

    collections: [
      {
        name: 'resources',
        label: 'Resources',
        label_singular: 'Resource',
        icon: 'description',
        file: 'resources.json',
        identifier_field: 'title',
        summary: '{{title}} ({{language}}, {{year}})',
        sortable_fields: ['title', 'authors', 'language', 'year'],
        table_columns: [
          'title',
          'authors',
          'language',
          'year',
          { field: '{{category.name}}', label: 'Category' },
          'tags',
        ],
        view_groups: {
          groups: [
            { name: 'category', label: 'Category', field: 'category.name' },
            { name: 'language', label: 'Language', field: 'language' },
            { name: 'year', label: 'Year', field: 'year' },
          ],
          default: 'category',
        },
        // use first page of first pdf in the list as thumb
        thumbnail: 'category.pdfs.*.file',
        fields: [
          // stable id for translation_of
          { name: 'id', label: 'ID', widget: 'uuid' },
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
            required: false,
            // store as a string bc sveltia forces ints to display with a comma, eg. "2,027"
            value_type: 'int/string',
            min: 1900,
            max: 2100,
          },
          { name: 'longResource', label: 'Over 15 pages?', widget: 'boolean' },
          {
            name: 'category',
            label: 'Category',
            widget: 'object',
            typeKey: 'name',
            // media_folder can't use a field value like {{category}}, so we need this dance to put
            // pdfs in category folders. can be simplified later if we arrange pdfs differently
            types: categories.map((category) => ({
              name: category,
              label: category,
              fields: [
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
                      media_folder: `/pdfs/${category.replaceAll('/', '-')}`,
                      // only this category's folder
                      media_libraries: { default: { config: { folders: ['field'] } } },
                    },
                  ],
                },
              ],
            })),
          },
          {
            name: 'translation_of',
            label: 'Translation of…',
            widget: 'relation',
            collection: 'resources',
            required: false,
            value_field: 'id',
            search_fields: ['title'],
            display_fields: ['{{title}} ({{language}}, {{year}})'],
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
        name: 'series',
        label: 'Series',
        label_singular: 'Series',
        icon: 'library_books',
        file: 'series.json',
        identifier_field: 'title',
        fields: [
          // stable id for relations
          { name: 'id', label: 'ID', widget: 'uuid' },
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
