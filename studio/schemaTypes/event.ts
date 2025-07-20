// studio/schemas/event.ts
import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'event',
  title: 'Historical Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'string',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: ['War', 'Crime', 'Culture', 'Science', 'Politics', 'Other'],
      },
    }),
    defineField({
      name: 'slides',
      title: 'Slides',
      type: 'array',
      of: [{ type: 'string' }],
      validation: Rule => Rule.min(1).max(3),
    }),
    // NEW IMAGE FIELDS
    defineField({
      name: 'imageUrl',
      title: 'Generated Image URL',
      type: 'url',
      description: 'AI-generated image for this historical event'
    }),
    defineField({
      name: 'imagePrompt',
      title: 'Image Generation Prompt',
      type: 'text',
      description: 'The prompt used to generate the image'
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
  ],
})