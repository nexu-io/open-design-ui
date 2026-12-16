import { useState } from 'react';
import { IconButton } from 'open-design-ui/icon-button';
import { WorkspaceNavigationRail, WorkspaceRailItem } from 'open-design-ui/workspace-navigation-rail';
import { RemixIcon } from '../../../design-system/react/RemixIcons';

const studios = [
  { label: 'Game Studio', icon: 'gamepad-line' },
  { label: 'Ads Studio', icon: 'movie-ai-line' },
  { label: 'Motion Studio', icon: 'film-ai-line' },
  { label: 'Design Studio', icon: 'pencil-ruler-2-line' },
];

export function WorkspaceNavigationRailDemo() {
  const [current, setCurrent] = useState('Game Studio');
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const visibleStudios = studios.filter(({ label }) => !showSearch || label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <WorkspaceNavigationRail
      aria-label="Workspace navigation"
      style={{ minWidth: 0, maxWidth: '100%', height: '26rem' }}
    >
      <header className="om-app-sidebar-head om-app-sidebar-head-workspace">
        <div className="om-app-sidebar-workspace-brand">
          <IconButton
            variant="ghost"
            aria-label="Back to Game Studio"
            className="motion-icon-button om-app-sidebar-back-explore"
            icon={<RemixIcon name="arrow-left-s-line" />}
            onClick={() => setCurrent('Game Studio')}
          />
          <span className="om-app-sidebar-drawer-title">Super Agent</span>
        </div>
        <div className="om-app-sidebar-head-actions">
          <IconButton
            aria-label="Search"
            aria-expanded={showSearch}
            className="motion-icon-button"
            icon={<RemixIcon name="search-line" />}
            onClick={() => setShowSearch(value => !value)}
          />
        </div>
      </header>
      {showSearch && (
        <input
          type="search"
          aria-label="Filter studios"
          className="om-app-sidebar-primary"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
      )}
      <div className="om-app-sidebar-primary">
        <WorkspaceRailItem
          newTask
          active={current === 'New task'}
          icon={<RemixIcon name="add-circle-line" />}
          filledIcon={<RemixIcon name="add-circle-line" weight="fill" />}
          onClick={() => setCurrent('New task')}
        >
          New task
        </WorkspaceRailItem>
      </div>
      <div className="om-app-sidebar-scroll">
        <nav className="om-app-sidebar-nav" aria-label="Creative studio">
          <WorkspaceRailItem
            active={current === 'Library'}
            icon={<RemixIcon name="folder-open-line" />}
            filledIcon={<RemixIcon name="folder-open-line" weight="fill" />}
            onClick={() => setCurrent('Library')}
          >
            Library
          </WorkspaceRailItem>
          <div className="om-app-sidebar-section" role="group" aria-label="Studios">
            <h2 className="om-app-sidebar-section-title">Studios</h2>
            {visibleStudios.map(({ label, icon }) => (
              <WorkspaceRailItem
                key={label}
                active={current === label}
                icon={<RemixIcon name={icon} />}
                filledIcon={<RemixIcon name={icon} weight="fill" />}
                onClick={() => setCurrent(label)}
              >
                {label}
              </WorkspaceRailItem>
            ))}
          </div>
        </nav>
        <section className="om-app-sidebar-section" aria-label="Tasks">
          <h2 className="om-app-sidebar-section-title">Tasks</h2>
          <WorkspaceRailItem
            active={current === 'Untitled prototype'}
            icon={<RemixIcon name="file-line" />}
            onClick={() => setCurrent('Untitled prototype')}
          >
            Untitled prototype
          </WorkspaceRailItem>
        </section>
      </div>
    </WorkspaceNavigationRail>
  );
}
