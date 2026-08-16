import { forwardRef } from 'react'
import { FiSearch } from 'react-icons/fi'

export const SearchBar = forwardRef(function SearchBar(
  { placeholder = 'Search for groceries, brands and more', onSearch, className = '', ...props },
  ref,
) {
  return (
    <div className={`search-field ${className}`.trim()}>
      <FiSearch aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        placeholder={placeholder}
        aria-label="Search products"
        onChange={(event) => onSearch?.(event.target.value)}
        {...props}
      />
    </div>
  )
})