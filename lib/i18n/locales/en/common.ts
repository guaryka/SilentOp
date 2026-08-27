export const common = {
  nav: {
    dashboard: 'Dashboard',
    calendar: 'Calendar',
    history: 'History',
    overview: 'Overview',
    analytics: 'Analytics',
    trades: 'History',
    journal: 'Journal',
    import: 'Import CSV',
    'api-test': 'API Explorer',
    settings: 'Settings',
    main: 'Main',
    configuration: 'Configuration'
  },
  calendar: {
    title: 'Trading Calendar',
    viewModes: {
      calendar: 'Calendar View',
      list: 'List View'
    }
  },
  actions: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    clear: 'Clear',
    back: 'Back',
    close: 'Close',
    backToOverview: 'Back to Overview',
    confirmDelete: 'Are you sure you want to delete this?',
    signOut: 'Sign Out'
  },
  accounts: {
    manage: 'Manage Accounts',
    manageSubtitle: 'Manage trading wallets and EA synchronization configuration',
    add: 'Add Account',
    addNew: 'Add New Trading Account',
    editAccount: 'Edit Account',
    name: 'Account Name',
    balance: 'Starting Balance',
    initialBalance: 'Starting balance: {balance}',
    platform: 'Platform',
    noAccounts: 'No trading accounts yet.',
    createFirst: 'Create one to get started.',
    createSuccess: 'Account "{name}" created successfully',
    createWalletSuccess: 'Successfully created wallet "{name}"!',
    updateSuccess: 'Account updated successfully',
    deleteSuccess: 'Account and all associated trades deleted successfully!',
    deleteConfirm: 'Are you sure you want to delete this trading account? ALL ASSOCIATED TRADES will also be permanently deleted!',
    nameRequired: 'Please enter an account name!',
    guideButton: '📖 MT5 EA Bot Connection & Setup Guide',
    guideTitle: 'MT5 Setup Steps:',
    step1Title: '1. Open MT5 Configuration:',
    step1Desc: 'Open MT5 &rarr; Select <strong>Tools</strong> &rarr; <strong>Options</strong> (or press <code>Ctrl + O</code>) &rarr; Switch to the <strong>Expert Advisors</strong> tab.',
    step2Title: '2. Enable WebRequest & Add Server URL:',
    step2Desc: 'Check the box <strong>"Allow WebRequest for listed URL:"</strong> and add the URL below to the list:',
    step3Title: '3. Enable Algo Trading:',
    step3Desc: 'Check <strong>"Allow Algo Trading"</strong> and make sure the <strong>Algo Trading</strong> button on the MT5 toolbar is active (green 🟢).',
    step4Title: '4. Enter AccountId in EA inputs:',
    step4Desc: 'Attach the <strong>SilentOp.mq5</strong> EA to an MT5 chart. In the <strong>Inputs</strong> tab, copy the corresponding <strong>Account ID (UID)</strong> below and paste it into the <code>AccountId</code> parameter.',
    uidLabel: 'Account ID (UID):',
    copyIdTooltip: 'Copy Account ID to paste into MT5 Bot or CSV Import',
    copyUrlTooltip: 'Copy WebRequest URL',
    copied: 'Copied',
    copyId: 'Copy ID',
    newWalletName: 'Wallet / Account Name (* Required)',
    newWalletPlaceholder: 'e.g. The5ers 100k Challenge, Live Account...',
    newWalletBalance: 'Starting Balance ($)',
    createNewWalletBtn: 'Create New Trading Wallet'
  },
  platforms: {
    csv: 'CSV (Custom Template)',
    mt5: 'MetaTrader 5 (MT5)',
    topstep: 'Topstep',
    the5er_mt5: 'The5ers MT5',
    other: 'Other Platform'
  },
  notifications: {
    title: 'Notifications',
    noUpdates: 'No updates yet'
  },
  development: {
    comingSoon: 'Feature Pending Development',
    description: 'This feature is currently under design and development. Please check back later.',
    analyticsDesc: 'Deep dive into your trading statistics is coming soon. We will update as soon as possible!',
    journalDesc: 'Trading journal to record your emotions and plans is coming soon. This feature will be available shortly!',
    settingsDesc: 'Account settings and system configuration page is coming soon. Thank you for your patience!'
  },
  themes: {
    light: 'Light Mode',
    dark: 'Dark Mode',
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode'
  },
  copyright: '© {year} Guaryka Ltd. All Rights Reserved.'
}
