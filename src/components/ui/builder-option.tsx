interface BuilderOptionProps {
  title: string
  description?: string
  isActive: boolean
  onClick: () => void
  type?: 'radio' | 'checkbox'
  disabled?: boolean
  locked?: boolean
  badge?: string
}

export function BuilderOption({
  title,
  description,
  isActive,
  onClick,
  type = 'radio',
  disabled = false,
  locked = false,
  badge,
}: BuilderOptionProps) {
  return (
    <button
      onClick={(e) => {
        if (disabled || locked) {
          e.preventDefault()
          return
        }
        onClick()
      }}
      disabled={disabled}
      className={`flex h-[60px] w-full flex-col justify-between border p-2 text-left transition-all sm:h-[66px] sm:p-3 lg:h-[76px] lg:p-4 ${
        disabled
          ? 'border-border/50 bg-muted/10 text-muted-foreground/30 cursor-not-allowed'
          : isActive
            ? `border-accent bg-accent/10 text-foreground ${locked ? 'cursor-default' : ''}`
            : locked
              ? 'border-border text-muted-foreground cursor-default'
              : 'border-border text-muted-foreground hover:border-accent/50'
      }`}
    >
      <div className="flex w-full items-center justify-between">
        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-wider uppercase sm:text-[10px] lg:text-xs">
          {title}
          {badge && (
            <span className="border-accent/50 text-accent rounded-full border px-1 py-0 font-mono text-[6px] tracking-widest whitespace-nowrap normal-case sm:text-[7px]">
              {badge}
            </span>
          )}
        </span>
        {!locked && !disabled && (
          <div
            className={`flex h-3 w-3 items-center justify-center border ${isActive ? 'bg-accent border-accent' : 'border-border'}`}
          >
            {isActive && (
              <div className={`bg-background ${type === 'checkbox' ? 'h-1.5 w-1.5' : 'h-1 w-1'}`} />
            )}
          </div>
        )}
      </div>
      {description && (
        <span className="mt-1 line-clamp-2 font-mono text-[8px] lowercase opacity-80 sm:text-[9px] lg:mt-2 lg:text-[10px]">
          {description}
        </span>
      )}
    </button>
  )
}
