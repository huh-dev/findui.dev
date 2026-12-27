/** The libraries that most projects use, by framework: whole libraries first, then the additions.
    Checked in December 2026 by downloads: npm, pub.dev, NuGet, Packagist, PyPI and RubyGems. Material 3 is what a new Compose project starts with.
    A framework without a clear answer is left out, such as SwiftUI, where nothing counts downloads. Look again now and then, because this changes. */
export const MOST_USED: Readonly<Record<string, readonly string[]>> = {
  // shadcn/ui installs Radix or Base UI, so those two come after it even though their own numbers are higher.
  react: ['shadcn', 'material-ui', 'radix-primitives', 'base', 'headless-ui', 'aria', 'ant-design', 'mantine', 'recharts', 'sonner', 'tanstack-table', 'tiptap'],
  html: ['bootstrap', 'daisy', 'chart-js', 'echarts', 'swiper'],
  vue: ['headless-ui', 'reka-ui', 'vuetify', 'nuxt-ui', 'element-plus', 'primevue', 'vue-sonner'],
  angular: ['angular-material', 'primeng', 'ng-zorro', 'angular-cdk'],
  svelte: ['bits-ui', 'shadcn-svelte', 'svelte-sonner', 'svelte-flow', 'layerchart'],
  'react-native': ['react-native-paper', 'heroui-native', 'tamagui', 'react-native-keyboard-controller', 'gorhom-bottom-sheet'],
  flutter: ['flutter-material-ui', 'flutter-cupertino-ui', 'fl-chart', 'flutter-map'],
  'jetpack-compose': ['compose-material3'],
  blazor: ['mudblazor', 'radzen-blazor'],
  laravel: ['filament', 'flux'],
  django: ['django-unfold', 'django-tables2'],
  'rails-hotwire': ['chartkick'],
}

/** The most used ones for a framework and what it is based on, in order. */
export const getMostUsed = (madeFor: readonly string[]) => [...new Set(madeFor.flatMap((framework) => MOST_USED[framework] ?? []))]
