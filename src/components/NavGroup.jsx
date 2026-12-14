// AI-assisted - see AI-USAGE.md #16.
import { NavLink } from 'react-router-dom';
import { isActive } from '../data/navigation.js';
import NavIcon from './NavIcon.jsx';

// One navigation group. The same markup is a dropdown on wide screens and an
// expandable section inside the compact menu; styles.css decides which.
export default function NavGroup({ group, pathname, open, onToggle, onFocusLeave, children }) {
  const panelId = `site-nav-${group.id}`;
  const active = isActive(group, pathname);

  return (
    <li
      className={`site-nav__group${open ? ' is-open' : ''}`}
      onBlur={({ currentTarget, relatedTarget }) => open && relatedTarget && !currentTarget.contains(relatedTarget) && onFocusLeave()}
    >
      <button
        type="button"
        className={`site-nav__link${active ? ' is-active' : ''}`}
        aria-current={active ? 'true' : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {group.label}
        <NavIcon name="chevron" className="site-nav__chevron" />
      </button>
      <div id={panelId} className="site-nav__panel">
        <div className="site-nav__panel-inner">
          <ul role="list">
            {group.items.map((item) => {
              const id = `site-nav-item-${item.to.slice(1)}`;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={`site-nav__item${isActive(item, pathname) ? ' is-active' : ''}`}
                    aria-labelledby={id}
                    aria-describedby={`${id}-description`}
                  >
                    <NavIcon name={item.icon} className="site-nav__item-icon" />
                    <span>
                      <span id={id} className="site-nav__item-label">{item.label}</span>
                      <span id={`${id}-description`} className="site-nav__item-description">{item.description}</span>
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
          {children}
        </div>
      </div>
    </li>
  );
}
