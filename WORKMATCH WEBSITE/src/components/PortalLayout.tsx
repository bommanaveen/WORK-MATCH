import React from 'react';
import { CustomerPortalSidebar } from './CustomerPortalSidebar';
import { WorkerPortalSidebar } from './WorkerPortalSidebar';

interface PortalLayoutProps {
  role: 'customer' | 'worker';
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ role, children }) => {
  return (
    <div className="portal-layout-wrapper">
      <div className="portal-grid-container">
        {/* Fixed Left Sidebar Column */}
        <aside className="portal-sidebar-column">
          {role === 'customer' ? <CustomerPortalSidebar /> : <WorkerPortalSidebar />}
        </aside>

        {/* Scrollable Right Main Content Column */}
        <main className="portal-main-content-scroll">
          {children}
        </main>
      </div>
    </div>
  );
};
