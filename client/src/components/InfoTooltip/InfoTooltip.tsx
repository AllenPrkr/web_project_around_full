import { useEffect, useId, useRef } from 'react'
import errorIcon from '../../images/auth-error.svg'
import successIcon from '../../images/auth-success.svg'

type InfoTooltipProps = {
  isOpen: boolean
  isSuccess: boolean
  message: string
  onClose: () => void
}

export default function InfoTooltip({
  isOpen,
  isSuccess,
  message,
  onClose,
}: InfoTooltipProps): React.JSX.Element | null {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return

    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="popup popup_is-opened info-tooltip-popup"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="popup__content info-tooltip"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          ref={closeButtonRef}
          className="popup__close"
          type="button"
          aria-label="Cerrar ventana"
          onClick={onClose}
        />
        <img
          className="info-tooltip__icon"
          src={isSuccess ? successIcon : errorIcon}
          alt=""
          aria-hidden="true"
        />
        <h2 className="info-tooltip__message" id={titleId}>
          {message}
        </h2>
      </div>
    </div>
  )
}
