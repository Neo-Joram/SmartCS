import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export default function AdvancedMenu({ items }) {
  const [show, setShow] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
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
      <div className="flex mb:flex-col space-x-4 py-2 px-4 mb:space-x-0 mb:space-y-2 mb:py-2 mb:px-4 mb:gap-2 mb:w-48">
        {items.map((item) => (
          <Link
            key={item.key}
            to={item.link}
            className="cursor-pointer text-white mb:text-black hover:text-blue-300"
          >
            {item.label}
          </Link>
        ))}

        <Link to={"/profile/settings"} className="hidden mb:block">
          Settings
        </Link>
      </div>
    </div>
  );
}
