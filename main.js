// @ts-check

import CMS from '@sveltia/cms';

// sveltia variable type names can't contain spaces, so we need to do a little
// dance to show the labels we want.
/** @type {Record<string, string>} */
const categories = {
  'coming-out-identity': 'Coming Out / Identity',
  'drug-use': 'Drug Use',
  'emotional-self-care': 'Emotional Self-Care',
  'history': 'History',
  'legal': 'Legal',
  'lgbtq-prisoner-writing': 'LGBTQ Prisoner Writing',
  'living-with-hiv-hep-c': 'Living with HIV/Hep C',
  'physical-wellbeing': 'Physical Wellbeing',
  'prison-abolition': 'Prison Abolition',
  'resource-lists': 'Resource Lists',
  'safer-sex': 'Safer Sex',
  'sex-work': 'Sex Work',
  'smut': 'Smut',
  'spirituality': 'Spirituality',
  'tattooing': 'Tattooing',
  'trans-health': 'Trans Health',
  'women-feminism': 'Women / Feminism',
  'writing-on-hiv-aids': 'Writing on HIV/AIDS',
};

CMS.registerStringTransformation('categoryLabel', (key) => categories[key] ?? key);
CMS.registerStringTransformation('pdfThumbnail', (file) =>
  typeof file === 'string' ? file.replace(/^\/pdfs\//, '').replace(/\.pdf$/i, '.320.webp') : '',
);

CMS.init({
  config: {
    load_config_file: false,

    backend: {
      name: 'github',
      repo: 'prisonercorrespondenceproject/resource-library',
      branch: 'main',
      auth_methods: ['token'],
      prompt_commit_messages: 'suffix',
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
        media_folder: '.thumbnails',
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
            // group headers use values instead of labels... as a workaround we
            // group by the category folder in the first pdf's path instead of
            // by the category key.
            {
              name: 'category',
              label: 'Category',
              field: 'category.pdfs.0.file',
              pattern: '(?<=^/pdfs/)[^/]+',
            },
            { name: 'language', label: 'Language', field: 'language' },
            { name: 'year', label: 'Year', field: 'year' },
          ],
          default: 'category',
        },
        thumbnail: '/.thumbnails/{{fields.category.pdfs.0.file | pdfThumbnail}}',
        fields: [
          // stable id for translation_of
          { name: 'id', label: 'ID', widget: 'hidden', default: '{{uuid}}' },
          { name: 'title', label: 'Title', widget: 'string' },
          { name: 'description', label: 'Description', widget: 'text' },
          {
            name: 'category',
            label: 'Category',
            widget: 'object',
            typeKey: 'name',
            // media_folder can't use a field value like {{category}}, so we need this dance to put
            // pdfs in category folders. can be simplified later if we arrange pdfs differently.
            // does result in awkwardness in the cms where you have to set a category to upload a
            // pdf.
            types: Object.entries(categories).map(([key, label]) => ({
              name: key,
              label,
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
                      media_folder: `/pdfs/${label.replaceAll('/', '-')}`,
                      // only this category's folder
                      media_libraries: { default: { config: { folders: ['field'] } } },
                    },
                  ],
                },
              ],
            })),
          },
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
          { name: 'longResource', label: 'Over 15 pages?', widget: 'boolean' },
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
