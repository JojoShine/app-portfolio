import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import { artworkUrl } from './src/shared/utils/image.js'

export default {
  plugins: [
    tailwindcss(),
    autoprefixer(),
    {
      postcssPlugin: 'catalog-artwork',
      OnceExit(root) {
        root.walkDecls(decl => {
          if (!decl.value.includes('artwork(')) return
          decl.value = decl.value.replace(/\bartwork\(([\w-]+)\)/g, (_, name) => `url("${artworkUrl(name)}")`)
        })
      },
    },
  ],
}
