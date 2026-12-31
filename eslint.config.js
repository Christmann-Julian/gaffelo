import { configApp } from '@adonisjs/eslint-config'
import { react } from '@adonisjs/eslint-config/react'

export default configApp(...react, {
  rules: {
    '@adonisjs/no-backend-import-in-frontend': [
      'error',
      { allowed: ['../../resources/lang/**', '../../content/openings.json'] },
    ],
  },
})
