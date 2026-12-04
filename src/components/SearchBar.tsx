import { useEffect, useState, type FormEvent } from "react";
import searchIcon from "../assets/icons/search.svg";
import { Button } from "./Button";
import s from "./SearchBar.module.css";

interface SearchBarProps {
  initial?: string;
  placeholder?: string;
  onSearch: (q: string) => void;
  autoFocus?: boolean;
}

export function SearchBar({ initial = "", placeholder, onSearch, autoFocus }: SearchBarProps) {
  const [q, setQ] = useState(initial);
  useEffect(() => setQ(initial), [initial]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(q);
  };

  return (
    <form className={s.bar} onSubmit={submit} role="search">
      <img src={searchIcon} width={20} height={20} alt="" />
      <label htmlFor="search-input" className="visually-hidden">
        Search precedents
      </label>
      <input
        id="search-input"
        className={s.input}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
