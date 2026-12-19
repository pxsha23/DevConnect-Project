import { useEffect, useId, useRef, useState } from "react";

export default function SelectMenu({ id, labelId, value, options, onChange }) {
  const generatedId = useId();
  const controlId = id || `select-${generatedId}`;
  const listId = `${controlId}-listbox`;
  const selectedIndex = options.findIndex(option => option.value === value);
  const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const currentOption = options[currentIndex];
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(currentIndex);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const optionRefs = useRef([]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeIndex]);

  const openMenu = index => {
    setActiveIndex(index);
    setOpen(true);
  };

  const choose = index => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setActiveIndex(index);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      if (!open) {
        openMenu(currentIndex);
      } else {
        setActiveIndex(index => (index + direction + options.length) % options.length);
      }
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const index = event.key === "Home" ? 0 : options.length - 1;
      if (!open) openMenu(index);
      else setActiveIndex(index);
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(activeIndex);
      else openMenu(currentIndex);
      return;
    }

    if (event.key.length === 1 && /^[a-z0-9]/i.test(event.key)) {
      const start = open ? activeIndex : currentIndex;
      for (let offset = 1; offset <= options.length; offset += 1) {
        const index = (start + offset) % options.length;
        if (options[index].label.toLowerCase().startsWith(event.key.toLowerCase())) {
          event.preventDefault();
          setActiveIndex(index);
          setOpen(true);
          break;
        }
      }
    }
  };

  if (!currentOption) return null;

  return (
    <div className={`select-menu${open ? " is-open" : ""}`} ref={rootRef}>
      <button
        ref={buttonRef}
        id={controlId}
        className="select-trigger"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-expanded={open}
        aria-labelledby={labelId ? `${labelId} ${controlId}-value` : undefined}
        aria-activedescendant={open ? `${listId}-option-${activeIndex}` : undefined}
        onClick={() => open ? setOpen(false) : openMenu(currentIndex)}
        onKeyDown={onKeyDown}
        onBlur={event => {
          if (!rootRef.current?.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <span className="select-trigger-copy">
          <span className="select-trigger-value" id={`${controlId}-value`}>{currentOption.label}</span>
          {currentOption.description && <span className="select-trigger-description">{currentOption.description}</span>}
        </span>
        <span className="select-trigger-chevron" aria-hidden="true" />
      </button>
      <div
        className="select-popover"
        id={listId}
        role="listbox"
        aria-labelledby={labelId || controlId}
        hidden={!open}
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            ref={node => { optionRefs.current[index] = node; }}
            id={`${listId}-option-${index}`}
            className={`select-option${index === activeIndex ? " is-active" : ""}${index === currentIndex ? " is-selected" : ""}`}
            role="option"
            aria-selected={index === currentIndex}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(index)}
          >
            <span className="select-option-copy">
              <span className="select-option-label">{option.label}</span>
              {option.description && <span className="select-option-description">{option.description}</span>}
            </span>
            <span className="select-option-check" aria-hidden="true">{index === currentIndex ? "✓" : ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
