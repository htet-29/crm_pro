import { Search } from 'lucide-react';

interface SearchBarProps {
  searchQuery: string;
  onInputChange: (query: string) => void;
  placeholder?: string;
}

const SearchBar = ({
  searchQuery,
  onInputChange,
  placeholder = 'Search contacts...',
}: SearchBarProps) => {
  return (
    <div className="relative">
      <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => onInputChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 py-3 pr-4 pl-10 text-gray-800 focus:border-transparent focus:ring-2 focus:ring-blue-900 focus:outline-none"
      />
    </div>
  );
};

export default SearchBar;
