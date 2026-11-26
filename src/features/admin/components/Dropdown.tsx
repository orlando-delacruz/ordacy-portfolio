import { Check, ChevronDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import * as S from './styles/dropdown.styled'

export type DropdownOption = { value: string; label: string }

type DropdownProps = {
  id?: string
  /** Form field name; a hidden input keeps FormData working. */
  name?: string
  options: readonly DropdownOption[]
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
  /** Leading icon inside the trigger, e.g. a filter glyph. */
  icon?: LucideIcon
  invalid?: boolean
  disabled?: boolean
  /** Row/toolbar density: content-sized and shorter. Default fills its field. */
  compact?: boolean
  'aria-label'?: string
}

const OPTION_HEIGHT = 36
const MENU_MAX_HEIGHT = 256
const MENU_CHROME = 10

type MenuPosition = {
  top: number
  left: number
  width: number
  /** Body, or the open dialog: a body portal would sit behind its top layer. */
  container: HTMLElement
}

/** Shared admin picker: a styled trigger over a custom listbox. */
export function Dropdown({
  id,
  name,
  options,
  defaultValue,
  value,
  onChange,
  icon: Lead,
  invalid,
  disabled,
  compact,
  'aria-label': ariaLabel,
}: DropdownProps) {
  const [internal, setInternal] = useState(defaultValue ?? '')
  const [position, setPosition] = useState<MenuPosition | null>(null)
  const open = position !== null
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const rootRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLSpanElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const current = value !== undefined ? value : internal
  const selected =
    options.find((option) => option.value === current) ?? options[0]

  const close = (returnFocus = true) => {
    setPosition(null)
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
  }

  const commit = (next: string) => {
    if (value === undefined) setInternal(next)
    onChange?.(next)
    // A native change lets a surrounding form mark itself dirty.
    inputRef.current?.dispatchEvent(new Event('change', { bubbles: true }))
    close()
  }

  const toggle = () => {
    if (open) {
      close()
      return
    }
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const height = Math.min(
      options.length * OPTION_HEIGHT + MENU_CHROME,
      MENU_MAX_HEIGHT,
    )
    const below = rect.bottom + 4
    const top =
      below + height > window.innerHeight
        ? Math.max(4, rect.top - height - 4)
        : below
    setPosition({
      top,
      left: rect.left,
      width: rect.width,
      container: triggerRef.current?.closest('dialog') ?? document.body,
    })
  }

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setPosition(null)
      }
    }
    // The fixed panel stays put on a page scroll; only an explicit close ends it.
    const onResize = () => setPosition(null)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  // Move focus into the list so arrows and Escape work immediately.
  useEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const target =
      menu?.querySelector<HTMLElement>('[aria-selected="true"]') ??
      menu?.querySelector<HTMLElement>('[role="option"]')
    // preventScroll: a focus-induced page scroll would trip the close listener.
    target?.focus({ preventScroll: true })
  }, [open])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    const menu = menuRef.current
    if (!menu) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key === 'Tab') {
      setPosition(null)
      return
    }
    const items = Array.from(
      menu.querySelectorAll<HTMLElement>('[role="option"]'),
    )
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      items[(index + delta + items.length) % items.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <S.Wrapper ref={rootRef}>
      {name && (
        <input
          ref={inputRef}
          type="hidden"
          name={name}
          value={selected?.value ?? ''}
          readOnly
        />
      )}
      <S.Trigger
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${triggerId}-list` : undefined}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        $invalid={invalid}
        $compact={compact}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) close()
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            toggle()
          }
        }}
      >
        {Lead && (
          <S.LeadIcon>
            <Lead size={16} strokeWidth={2} aria-hidden="true" />
          </S.LeadIcon>
        )}
        <S.TriggerLabel>{selected?.label ?? ''}</S.TriggerLabel>
        <S.Chevron aria-hidden="true">
          <ChevronDown size={16} strokeWidth={2} />
        </S.Chevron>
      </S.Trigger>

      {open &&
        position &&
        createPortal(
          <S.Menu
            ref={menuRef}
            role="listbox"
            id={`${triggerId}-list`}
            aria-labelledby={triggerId}
            $top={position.top}
            $left={position.left}
            $width={position.width}
            onKeyDown={onMenuKeyDown}
          >
            {options.map((option) => {
              const isSelected = option.value === selected?.value
              return (
                <S.Option
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  $selected={isSelected}
                  onClick={() => commit(option.value)}
                >
                  <S.OptionLabel>{option.label}</S.OptionLabel>
                  {isSelected && (
                    <S.OptionCheck aria-hidden="true">
                      <Check size={16} strokeWidth={2} />
                    </S.OptionCheck>
                  )}
                </S.Option>
              )
            })}
          </S.Menu>,
          position.container,
        )}
    </S.Wrapper>
  )
}

