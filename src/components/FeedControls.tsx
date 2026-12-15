import { memo } from 'react'
import { EVENT_TYPES } from '../types/event.ts'
import { BUFFER_SIZES, FLUSH_OPTIONS, TIME_WINDOWS, type TypeFilter } from '../utils/helpers.ts'

interface FeedControlsProps {
  windowMs: number
  typeFilter: TypeFilter
  bufferSize: number
  flushMs: number
  onWindowChange: (windowMs: number) => void
  onTypeChange: (type: TypeFilter) => void
  onBufferChange: (bufferSize: number) => void
  onFlushChange: (flushMs: number) => void
}

const TYPE_OPTIONS: readonly TypeFilter[] = ['all', ...EVENT_TYPES]

export const FeedControls = memo(function FeedControls({
  windowMs,
  typeFilter,
  bufferSize,
  flushMs,
  onWindowChange,
  onTypeChange,
  onBufferChange,
  onFlushChange,
}: FeedControlsProps) {
  return (
    <div className="controls">
      <fieldset>
        <legend>Window</legend>
        {TIME_WINDOWS.map((option) => (
          <button
            key={option.ms}
            type="button"
            className="bar-button"
            aria-pressed={windowMs === option.ms}
            onClick={() => onWindowChange(option.ms)}
          >
            {option.label}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Type</legend>
        {TYPE_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            className="bar-button"
            aria-pressed={typeFilter === option}
            onClick={() => onTypeChange(option)}
          >
            {option}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Buffer</legend>
        {BUFFER_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            className="bar-button"
            aria-pressed={bufferSize === size}
            onClick={() => onBufferChange(size)}
          >
            {size}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Throttle</legend>
        {FLUSH_OPTIONS.map((option) => (
          <button
            key={option.ms}
            type="button"
            className="bar-button"
            aria-pressed={flushMs === option.ms}
            onClick={() => onFlushChange(option.ms)}
          >
            {option.label}
          </button>
        ))}
      </fieldset>
    </div>
  )
})
