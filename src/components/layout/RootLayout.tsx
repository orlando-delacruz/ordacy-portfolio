import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BootIntro } from '@/app/BootIntro'
import { hideBootVeil, shouldPlayIntro } from '@/app/boot'
import { DesktopSidebar } from '@/components/navigation/DesktopSidebar'
import { MobileBottomNav } from '@/components/navigation/MobileBottomNav'
import { usePageScrollRestoration } from '@/hooks/usePageScrollRestoration'
import { recordView } from '@/services/views'
import { PublicThemeProvider } from './PublicThemeProvider'
import { SiteFooter } from './SiteFooter'
import { TopBar } from './TopBar'
import * as S from './styles/root-layout.styled'

export function RootLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [intro, setIntro] = useState(shouldPlayIntro)
  const finishIntro = useCallback(() => setIntro(false), [])
  const { pathname } = useLocation()

  // Forward links start at the top; browser back restores the exact position.
  usePageScrollRestoration()

  // Counts one view per public page load; the API dedupes within 30 minutes.
  useEffect(() => {
    recordView().catch(() => {
      // A counter outage must not affect the public site.
    })
  }, [])

  useEffect(() => {
    if (!intro) hideBootVeil()
  }, [intro])

  return (
    <PublicThemeProvider>
      <S.Shell>
        <S.SkipLink href="#main-content">Skip to content</S.SkipLink>
        <DesktopSidebar collapsed={collapsed} />
        <S.Content $collapsed={collapsed}>
          <TopBar
            collapsed={collapsed}
            onToggleSidebar={() => setCollapsed((current) => !current)}
          />
          <S.Main id="main-content" tabIndex={-1}>
            <S.MainInner>
              <Outlet />
              <SiteFooter />
            </S.MainInner>
          </S.Main>
        </S.Content>
        <MobileBottomNav key={pathname} />
      </S.Shell>
      {intro && <BootIntro onDone={finishIntro} />}
    </PublicThemeProvider>
  )
}
