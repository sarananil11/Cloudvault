import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'

/**
 * SearchBar — debounced search input with clear button
 */
const SearchBar = ({ onSearch, placeholder = 'Search files…', className = '' }) => {
  const [value, setValue] = useState('')

  // Debounce search to avoid hammering the API
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value)
    }, 350)
    return () => clearTimeout(timer)
  }, [value, onSearch])

  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="input pl-10 pr-9 h-10"
      />
      {value && (
        <button
          onClick={() => setValue('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

export default SearchBar
