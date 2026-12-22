import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    'vue/block-order': ['error', { order: ['template', 'script', 'style'] }]
  }
})
