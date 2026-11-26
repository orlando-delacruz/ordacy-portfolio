import { darkTheme, lightTheme } from '@/styles/theme'
import type { ThemeName } from '@/styles/theme'

/** SweetAlert2 options that follow the admin theme. */
export const swalTheme = (mode: ThemeName) => {
  const palette = mode === 'dark' ? darkTheme : lightTheme
  return {
    background: palette.colors.surface.default,
    color: palette.colors.text.primary,
    // White button text stays legible on both confirm surfaces.
    confirmButtonColor:
      mode === 'dark' ? '#0b6b63' : palette.colors.brand.deep,
    cancelButtonColor: '#52676b',
  }
}
