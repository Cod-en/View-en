import glass from './../glass.module.css'
import { SearchBar as Search } from './InputPack'
import { useVariables } from '../context/VariableContext'

const SearchBar = () => {
	const { search , setSearch } = useVariables()
	const handleSearch = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement> ) => {
    setSearch(e.target.value)
	}

  return (
    <div className={glass.searchbar}>
      <Search value={search} handleSearch={handleSearch} placeholder='Search files or tabs by name'/>

    </div>
  )
}

export default SearchBar
