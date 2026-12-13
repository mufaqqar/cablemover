import { createSocialImage } from '@/lib/seo/social-image'

export const alt = 'CableMover — compare home services by ZIP code'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default function TwitterImage() {
  return createSocialImage()
}
