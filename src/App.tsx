/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BagDrawer } from './components/BagDrawer';
import { LayoutShell } from './components/LayoutShell';
import { WeaveInspectorModal } from './components/WeaveInspectorModal';
import { EcosystemProvider, useEcosystem } from './context/EcosystemContext';
import { RoleBasedHome } from './pages/RoleBasedHome';
import { SareeMarketplace } from './pages/SareeMarketplace';
import { TechnicianPartner } from './pages/TechnicianPartner';
import { WeaverDashboard } from './pages/WeaverDashboard';

function ActiveScreen() {
  const { route } = useEcosystem();

  return (
    <LayoutShell>
      {route === 'home' && <RoleBasedHome />}
      {route === 'marketplace' && <SareeMarketplace />}
      {route === 'weaver' && <WeaverDashboard />}
      {route === 'technician' && <TechnicianPartner />}
      <WeaveInspectorModal />
      <BagDrawer />
    </LayoutShell>
  );
}

export default function App() {
  return (
    <EcosystemProvider>
      <ActiveScreen />
    </EcosystemProvider>
  );
}
