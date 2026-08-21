import './Tabs.css';

function Tabs({ tabs, activeId, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeId === tab.id}
          className={`tabs__item${activeId === tab.id ? ' tabs__item--active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.icon && <tab.icon className="tabs__icon" />}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

export default Tabs;
