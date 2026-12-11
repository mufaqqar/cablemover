'use client'

import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { apiVersion, dataset, projectId, studioBasePath, studioTitle } from './lib/sanity/env'
import { schemaTypes } from './sanity/schemas'
import { structure } from './sanity/structure'

export default defineConfig({
  name: 'cable-mover',
  title: studioTitle,
  basePath: studioBasePath,
  projectId: projectId || 'missing-project-id',
  dataset,
  apiVersion,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
  },
})
