import { SearchOutlined } from "@ant-design/icons";
import { Avatar, Input } from "antd";
import { useEffect, useRef, useState } from "react";

export default function AdvancedSearch({ setSearchQuery }) {
  const [show, setShow] = useState(false);
  const [query, setQuery] = useState(null);
  const onSearch = () => {
    setSearchQuery(query);
  };
  const searchRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      onSearch();
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShow(false);
      }
    }

    if (show) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [show]);

  return (
    <div className={""}>
      <Avatar
        size={32}
        icon={<SearchOutlined />}
        className="bg-black/10 cursor-pointer tb:hidden lp:hidden ds:hidden"
        onClick={() => setShow(!show)}
      />
      <Input
        prefix={<SearchOutlined />}
        placeholder="Search..."
        allowClear
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        className={`w-80 mb:hidden`}
      />
      <div
        ref={searchRef}
        className={`w-full flex items-center justify-center bg-black/40 py-2 z-50 ${
          show ? "absolute top-0 left-0 " : "hidden"
        }`}
      >
        <Input
          prefix={<SearchOutlined />}
          placeholder="Search..."
          allowClear
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`w-80`}
        />
      </div>
    </div>
  );
}
