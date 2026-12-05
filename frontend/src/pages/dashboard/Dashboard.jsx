// comonents/layout/DashboardLayout.jsx

import {Outlet} from 'react-router-dom';
import Sidebar from './slidebar';

function DashboardLayout() {
    return (
        <div className="flex min-h'screen bg-slate-50">
            <sidebar/>
            <main className= "min-w-0 flex-1">
                {/* outlet is where the page of the current URL appears */}
                <Outlet/>
            </main>
        </div>
    );
}

export default DashboardLayout;