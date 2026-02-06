import React from 'react';
import './Breadcrumbs.css';

const Breadcrumbs = ({ items = [] }) => {
  const defaultItems = [
    { label: 'Главная', onClick: null },
    { label: 'Каталог', onClick: null },
  ];

  const breadcrumbItems = items.length > 0 ? items : defaultItems;

  return (
    <nav className="breadcrumbs">
      <div className="container">
        <ol className="breadcrumbs-list">
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={index}>
              {index > 0 && <li className="separator">/</li>}
              <li>
                {item.onClick ? (
                  <button onClick={item.onClick} className="breadcrumb-link">
                    {item.label}
                  </button>
                ) : (
                  <span>{item.label}</span>
                )}
              </li>
            </React.Fragment>
          ))}
        </ol>
      </div>
    </nav>
  );
};

export default Breadcrumbs;

