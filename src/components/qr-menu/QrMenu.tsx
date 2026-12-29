import { useMemo, useState } from 'react';
import wordmark from '../../assets/brand/wordmark-purple.svg';
import { QR_MENU } from '../../data/qrMenu';
import { filterByDiet, type DietFilter } from '../../lib/dietFilter';
import { ItemList } from '../menu/MenuPanels';
import '../menu/menu.css';
import { Halftone } from '../ui/Halftone';
import './qr-menu.css';

const FILTERS: readonly { value: DietFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'veg', label: 'Veg' },
  { value: 'non-veg', label: 'Non-veg' },
];

export function QrMenu() {
  const [filter, setFilter] = useState<DietFilter>('all');
  const categories = useMemo(() => filterByDiet(QR_MENU, filter), [filter]);

  return (
    <div className="qr-menu">
      <header className="qr-menu__header grain">
        <Halftone tone="orange" className="qr-menu__halftone" />
        <img className="qr-menu__wordmark" src={wordmark} alt="Highness" />
        <h1 className="disp">
          The <span className="outline outline--purple">Menu</span>
        </h1>
        <p className="menu__halal">We only serve halal meat.</p>
        <div className="qr-menu__filters" role="group" aria-label="Filter by diet">
          {FILTERS.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>
      </header>

      <nav className="qr-menu__nav" aria-label="Menu sections">
        {categories.map((category) => (
          <a key={category.id} href={`#${category.id}`}>
            {category.label}
          </a>
        ))}
      </nav>

      <main className="qr-menu__sections grain grain--soft">
        {categories.map((category) => (
          <section key={category.id} id={category.id} aria-labelledby={`${category.id}-heading`}>
            <h2 className="disp" id={`${category.id}-heading`}>
              {category.label}
            </h2>
            <ItemList category={category} />
          </section>
        ))}
      </main>

      <footer className="qr-menu__footer grain">
        <p className="disp">Psst… made it this far?</p>
        <p className="whisper">Ask our team for your free fries. That’s the Highness insider privilege.</p>
      </footer>
    </div>
  );
}
