import { subscribeToStore } from '../../core/store';
import type { FeaturePage } from '../../types/common';
import { openCustomerProfileDrawer, refreshActiveDrawer, closeActiveCustomerDrawer } from './components/customer-drawer';
import { renderFarmersSubtab } from './subtabs/farmers';

let directory: HTMLElement;

export const page: FeaturePage = {
  title: () => 'Customers',

  mount(container: HTMLElement) {
    directory = container;
    const refresh = () => {
      if (!directory.hidden) renderFarmersSubtab(directory);
      refreshActiveDrawer();
    };
    subscribeToStore('customers', refresh);
    subscribeToStore('orders', refresh);
  },

  enter({ params, same }) {
    if (!same || !directory.querySelector('.directory')) renderFarmersSubtab(directory);
    // Existing order and analytics links can still open individual profiles.
    const [kind, id] = params;
    if (id && (kind === 'stockists' || kind === 'shoppers')) {
      openCustomerProfileDrawer(id, kind);
    } else {
      closeActiveCustomerDrawer();
    }
  },

  leave() {
    closeActiveCustomerDrawer();
  },
};
