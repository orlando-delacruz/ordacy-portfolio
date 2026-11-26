import { adminNavGroups } from '../navigation'
import * as S from './styles/admin-layout.styled'

type AdminNavProps = {
  /** Desktop icon rail: labels hidden, links keep their accessible names. */
  collapsed?: boolean
  /** Present only for the sidebar instance; the drawer must not duplicate it. */
  id?: string
  onNavigate?: () => void
}

/** Grouped admin links; used by the desktop sidebar and the mobile drawer. */
export function AdminNav({ collapsed, id, onNavigate }: AdminNavProps) {
  return (
    <S.Nav aria-label="Admin" id={id}>
      {adminNavGroups.map((group) => (
        <S.NavGroup key={group.id}>
          <S.NavGroupLabel
            id={`admin-nav-${group.id}`}
            $collapsed={collapsed}
          >
            {group.label}
          </S.NavGroupLabel>
          <S.NavList aria-labelledby={`admin-nav-${group.id}`}>
            {group.items.map(({ id: itemId, label, path, Icon }) => (
              <li key={itemId}>
                <S.NavLink
                  to={path}
                  end={path === '/admin'}
                  onClick={onNavigate}
                  $collapsed={collapsed}
                  aria-label={collapsed ? label : undefined}
                  title={collapsed ? label : undefined}
                >
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  <S.NavLabel $collapsed={collapsed}>{label}</S.NavLabel>
                </S.NavLink>
              </li>
            ))}
          </S.NavList>
        </S.NavGroup>
      ))}
    </S.Nav>
  )
}
