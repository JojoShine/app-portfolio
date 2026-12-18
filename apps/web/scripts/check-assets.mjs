import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'

for (const root of ['src', 'public']) {
  for (const file of readdirSync(root, { recursive: true })) {
    if (file.startsWith(join('modules', 'smart-community') + sep)) continue
    if (/\.(css|jsx?)$/.test(file)) {
      const source = readFileSync(join(root, file), 'utf8')
      if (file !== join('shared', 'utils', 'image.js') && /\.oss[-.][\w.-]+\.aliyuncs\.com/i.test(source)) {
        throw new Error(`${file} 请使用共享图片工具或 CSS artwork()，不要写死 OSS 域名`)
      }
      if (file.endsWith('.css') && /\[\s*src\s*[*^$|~]?=/i.test(source)) {
        throw new Error(`${file} 请使用类名或 data-image 定位图片，避免依赖构建后的文件名`)
      }
      continue
    }
    if (!/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(file)) continue
    if (root === 'src' && !/\.(webp|svg)$/i.test(file)) {
      throw new Error(`${file} 业务图请迁入 OSS，本地图标和装饰请使用 WebP 或 SVG`)
    }
    const limit = /\.svg$/i.test(file) ? 10_000 : 100_000
    if (statSync(join(root, file)).size > limit) {
      throw new Error(`${file} 超过 ${limit / 1000} KB，请压缩或迁入 OSS`)
    }
  }
}

let bytes = 0
for (const file of readdirSync('dist', { recursive: true })) {
  const path = join('dist', file)
  const stat = statSync(path)
  if (stat.isFile()) bytes += stat.size
  if (file.endsWith('.css') && readFileSync(path, 'utf8').includes('artwork(')) {
    throw new Error(`${path} 存在未转换的配图地址`)
  }
}
console.log(`前端构建体积 ${(bytes / 1_000_000).toFixed(2)} MB`)
if (bytes > 15_000_000) throw new Error('前端构建超过 15 MB，请检查新增资源')
