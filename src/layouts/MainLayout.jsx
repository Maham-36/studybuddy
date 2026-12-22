import {usePeriod} from '../components/World'
import Sidebar from '../components/navigation/Sidebar';

function MainLayout({ children }) {
  return (
    <div className="app-shell" data-period={usePeriod()}>
      <Sidebar />

      <div className="main-area">
        

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;