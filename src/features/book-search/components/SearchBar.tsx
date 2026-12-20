import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Search, X } from 'lucide-react'
import { fetchBookSuggestions } from '../api/bookApi'
import { useDebounce } from '../hooks/useDebounce'
import type { Book } from '../types/book'
import SearchSuggestionsDropdown from './SearchSuggestionsDropdown'

interface SearchBarProps {
  value: string
  history: string[]
  onChange: (nextValue: string) => void
  onSubmitSearch: (term: string) => void
  onSelectBook: (book: Book) => void
  onRemoveHistoryItem: (term: string) => void
  onClearHistory: () => void
}

// Ô nhập từ khóa tìm kiếm gọi gợi ý thật từ PostgreSQL (/api/books/suggestions)
export default function SearchBar({
  value,
  history,
  onChange,
  onSubmitSearch,
  onSelectBook,
  onRemoveHistoryItem,
  onClearHistory,
}: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [quickBooks, setQuickBooks] = useState<Book[]>([])
  const [matchingAuthors, setMatchingAuthors] = useState<string[]>([])

  const debouncedInput = useDebounce(value, 300)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLFormElement>(null)

  // Tải gợi ý nhanh từ API PostgreSQL kèm AbortController khi dropdown đang mở
  useEffect(() => {
    if (!isOpen) return

    const controller = new AbortController()
    fetchBookSuggestions(debouncedInput, 5, controller.signal)
      .then((res) => {
        setQuickBooks(res.books)
        setMatchingAuthors(res.authors)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
      })

    return () => controller.abort()
  }, [debouncedInput, isOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const hasOpenModal = document.querySelector('[role="dialog"]')
        if (!hasOpenModal) {
          event.preventDefault()
          inputRef.current?.focus()
          setIsOpen(true)
        }
      }
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmitSearch(value)
    setIsOpen(false)
  }

  return (
    <form
      ref={containerRef}
      role="search"
      onSubmit={handleSubmit}
      className="relative col-span-2 row-start-2 w-full sm:col-span-1 sm:col-start-2 sm:row-start-1 lg:mx-auto lg:max-w-[626px]"
    >
      <div className="flex h-12 items-center rounded-lg border border-[#d8dfe4] bg-[#f7f9fa] pr-2 transition-colors focus-within:border-accent focus-within:bg-white">
        <button
          type="submit"
          aria-label="Thực hiện tìm kiếm"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-accent hover:bg-wash"
        >
          <Search className="size-5" />
        </button>

        <input
          ref={inputRef}
          type="search"
          aria-label="Tìm theo tên sách, tác giả, ISBN, nhà xuất bản"
          aria-expanded={isOpen}
          aria-controls={isOpen ? 'search-autocomplete-panel' : undefined}
          autoComplete="off"
          value={value}
          placeholder="Tìm theo tên sách, tác giả, ISBN, NXB..."
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            onChange(event.target.value)
            setIsOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setIsOpen(false)
            }
          }}
          className="h-full min-w-0 flex-1 appearance-none bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />

        {value && (
          <button
            type="button"
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={() => {
              onChange('')
              setIsOpen(true)
              inputRef.current?.focus()
            }}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted hover:bg-wash hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}

        <kbd className="ml-1 hidden rounded border border-line bg-white px-1.5 py-0.5 font-sans text-xs text-muted sm:inline">
          Ctrl K
        </kbd>
      </div>

      {isOpen && (
        <SearchSuggestionsDropdown
          queryValue={value}
          history={history}
          matchingAuthors={matchingAuthors}
          quickBooks={quickBooks}
          onPickKeyword={(term) => {
            onSubmitSearch(term)
            setIsOpen(false)
          }}
          onPickBook={(book) => {
            onSubmitSearch(book.title)
            onSelectBook(book)
            setIsOpen(false)
          }}
          onRemoveHistoryItem={onRemoveHistoryItem}
          onClearHistory={onClearHistory}
        />
      )}
    </form>
  )
}
