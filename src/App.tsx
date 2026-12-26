import { useState } from 'react';
import type { Unit } from './types/Unit';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import knight from './knight.svg'
import Workspace from './components/Workspace';


export default function App() {
  const [unit, setUnit] = useState<Unit>({
    name: 'Royal Guard',
    baseSize: [25, 25],
    quantity: 20,

    soldierImage: knight,
    championImage: null,
    musicianImage: null,
    bannerImage: null,

    showName: true,
    showStats: true,
    showCutLines: true,

    stats: 'M 4   WS 5   S 4   T 4',
  });

  return (
    <div className="app">
      <Header disabled={!unit.quantity} />

      <div className="editor">
        <Sidebar
          unit={unit}
          setUnit={setUnit}
        />

        <Workspace unit={unit} />
      </div>
    </div>
  )
}
