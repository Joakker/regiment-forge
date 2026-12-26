import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import Workspace from './components/Workspace';
import StatusBar from './components/StatusBar';

export default function App() {
  return (
    <div className="app">
      <Header />

      <div className="editor">
        <Sidebar />

        <main className="main">
          <Toolbar />
          <Workspace />
          <StatusBar />
        </main>
      </div>
    </div>
  )
}