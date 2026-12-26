import { useState } from 'react';
import type { Unit } from './types/Unit';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import Workspace from './components/Workspace';
import StatusBar from './components/StatusBar';

export default function App() {
  const [unit, setUnit] = useState<Unit>({
    name: '',
    baseSize: 25,
    quantity: 20,

    soldierImage: null,
    championImage: null,
    musicianImage: null,
    bannerImage: null,

    showName: true,
    showStats: true,
    showCutLines: true,

    stats: '',
  });

  return (
    <div className="app">
      <Header />

      <div className="editor">
        <Sidebar
          unit={unit}
          setUnit={setUnit}
        />

        <main className="main">
          <Toolbar />
          <Workspace unit={unit} />
          <StatusBar />
        </main>
      </div>
    </div>
  )
}