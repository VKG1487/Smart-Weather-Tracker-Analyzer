import { useState, useRef } from "react";
import "./SearchBar.css";

export default function SearchBar({ onSearch, history, currentCity }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) {
      onSearch(value.trim());
      setValue("");
      inputRef.current?.blur();
      setFocused(false);
    }
  };

  const handleHistoryClick = (city) => {
    onSearch(city);
    setFocused(false);
    inputRef.current?.blur();
  };

  return (
    <div className={`search-wrap ${focused ? "focused" : ""}`}>
      <form className="search-form" onSubmit={handleSubmit}>
        <span className="search-icon">⌕</span>
        <input
          ref={inputRef}
          className="search-input"
          type="text"
          placeholder={`Currently: ${currentCity} — Search any city…`}
          value={value}
          onChange={e => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          autoComplete="off"
        />
        <button className="search-btn" type="submit">ANALYZE</button>
      </form>

      {focused && history.length > 0 && (
        <div className="search-history">
          <span className="history-label">Recent</span>
          <div className="history-list">
            {history.map(city => (
              <button key={city} className="history-item" onClick={() => handleHistoryClick(city)}>
                <span className="history-dot" />
                {city}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}